import { NextRequest } from "next/server";
import { getSupabaseServer } from "@/lib/supabase";
import { streamChat } from "@/lib/claude";
import { buildUserProfile } from "@/lib/profile";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { userId, message } = body;

  if (!userId || !message) {
    return new Response(JSON.stringify({ error: "Missing required fields" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const supabase = getSupabaseServer();

  // Ensure user exists
  const { data: existingUser } = await supabase.from("users").select("id").eq("id", userId).single();
  if (!existingUser) {
    await supabase.from("users").insert({ id: userId });
  }

  // Save user message
  await supabase.from("chat_messages").insert({
    user_id: userId,
    role: "user",
    content: message,
  });

  // Load chat history
  const { data: history } = await supabase
    .from("chat_messages")
    .select("role, content")
    .eq("user_id", userId)
    .order("created_at", { ascending: true })
    .limit(50);

  const messages = (history || []).map((m) => ({
    role: m.role as "user" | "assistant",
    content: m.content,
  }));

  // Build profile context
  const profileContext = await buildUserProfile(userId);

  // Stream response
  const stream = await streamChat(messages, profileContext);

  // Collect full response for saving
  const [streamForClient, streamForSave] = stream.tee();

  // Save assistant response in background
  saveAssistantMessage(streamForSave, supabase, userId).catch(console.error);

  return new Response(streamForClient, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Transfer-Encoding": "chunked",
    },
  });
}

async function saveAssistantMessage(
  stream: ReadableStream<Uint8Array>,
  supabase: ReturnType<typeof getSupabaseServer>,
  userId: string
) {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let fullResponse = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    fullResponse += decoder.decode(value, { stream: true });
  }

  if (fullResponse) {
    await supabase.from("chat_messages").insert({
      user_id: userId,
      role: "assistant",
      content: fullResponse,
    });
  }
}
