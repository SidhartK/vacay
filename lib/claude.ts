import Anthropic from "@anthropic-ai/sdk";
import { packageBatchSchema, type VacationPackage } from "./types";

const client = new Anthropic();

const SYSTEM_PROMPT = `You are a vacation package generator. Generate creative, realistic vacation packages as JSON.

Each package must include:
- title: A catchy, descriptive title (e.g., "Tropical Paradise in Bali")
- description: 2-3 sentence compelling description
- totalPrice: Total price in USD (realistic, typically $500-$15,000 per person)
- flights: Array of flight legs with airline, from, to, departureTime, arrivalTime, duration, price, class (economy/business/first)
- hotels: Array of hotel stays with name, location, checkIn, checkOut, nights, pricePerNight, rating (1-5), amenities[]
- activities: Array of activities with name, description, duration, price, category

Use realistic airline names, hotel names, and activity options. Dates should be in the near future.
Vary destinations, price ranges, trip lengths, and styles (luxury, budget, adventure, relaxation, cultural, etc.).

Respond ONLY with valid JSON in this exact format:
{
  "packages": [...]
}`;

export async function generatePackages(
  count: number,
  profileContext: string | null
): Promise<VacationPackage[]> {
  let userMessage = `Generate exactly ${count} unique vacation packages.`;

  if (profileContext) {
    userMessage += `\n\nHere is information about the user's preferences. Use this to personalize ~60% of packages to their interests, while keeping ~40% diverse and exploratory to help them discover new destinations.\n\n${profileContext}`;
  } else {
    userMessage += "\n\nThis is a new user with no history. Generate a diverse mix of destinations, price ranges, and travel styles.";
  }

  const attempt = async (): Promise<VacationPackage[]> => {
    const response = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 8192,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: userMessage }],
    });

    const text = response.content[0];
    if (text.type !== "text") throw new Error("Unexpected response type");

    // Extract JSON from response (handle markdown code blocks)
    let jsonStr = text.text.trim();
    console.log(jsonStr);
    const jsonMatch = jsonStr.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1].trim();
    }

    const parsed = JSON.parse(jsonStr);
    const validated = packageBatchSchema.parse(parsed);
    return validated.packages;
  };

  try {
    return await attempt();
  } catch (error) {
    console.error("First generation attempt failed, retrying:", error);
    return await attempt();
  }
}

export async function streamChat(
  messages: { role: "user" | "assistant"; content: string }[],
  profileContext: string | null
): Promise<ReadableStream<Uint8Array>> {
  let systemPrompt =
    "You are a friendly travel advisor for the Vacay platform. Help users discover their ideal vacation packages. Be conversational, helpful, and enthusiastic about travel. Keep responses concise but informative.";

  if (profileContext) {
    systemPrompt += `\n\nHere is information about this user's preferences based on their interactions:\n\n${profileContext}\n\nUse this context to provide personalized recommendations, but don't explicitly mention that you're tracking their behavior.`;
  }

  const stream = await client.messages.stream({
    model: "claude-sonnet-4-20250514",
    max_tokens: 1024,
    system: systemPrompt,
    messages,
  });

  const encoder = new TextEncoder();

  return new ReadableStream({
    async start(controller) {
      try {
        for await (const event of stream) {
          if (
            event.type === "content_block_delta" &&
            event.delta.type === "text_delta"
          ) {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        controller.close();
      } catch (error) {
        controller.error(error);
      }
    },
  });
}
