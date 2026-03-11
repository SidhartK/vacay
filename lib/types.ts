import { z } from "zod";

// --- Zod Schemas ---

export const flightSchema = z.object({
  airline: z.string(),
  from: z.string(),
  to: z.string(),
  departureTime: z.string(),
  arrivalTime: z.string(),
  duration: z.string(),
  price: z.number(),
  class: z.enum(["economy", "business", "first"]),
});

export const hotelSchema = z.object({
  name: z.string(),
  location: z.string(),
  checkIn: z.string(),
  checkOut: z.string(),
  nights: z.number(),
  pricePerNight: z.number(),
  rating: z.number(),
  amenities: z.array(z.string()),
});

export const activitySchema = z.object({
  name: z.string(),
  description: z.string(),
  duration: z.string(),
  price: z.number(),
  category: z.string(),
});

export const vacationPackageSchema = z.object({
  title: z.string(),
  description: z.string(),
  totalPrice: z.number(),
  flights: z.array(flightSchema),
  hotels: z.array(hotelSchema),
  activities: z.array(activitySchema),
});

export const packageBatchSchema = z.object({
  packages: z.array(vacationPackageSchema),
});

// --- TypeScript Types ---

export type Flight = z.infer<typeof flightSchema>;
export type Hotel = z.infer<typeof hotelSchema>;
export type Activity = z.infer<typeof activitySchema>;
export type VacationPackage = z.infer<typeof vacationPackageSchema>;

export interface VacationPackageRow {
  id: string;
  title: string;
  description: string;
  image_path: string;
  total_price: number;
  flights: Flight[];
  hotels: Hotel[];
  activities: Activity[];
  batch_id: string;
  created_at: string;
}

export type ActionType = "interested" | "not_interested" | "viewed_details" | "feedback";

export interface UserAction {
  id: string;
  user_id: string;
  package_id: string;
  type: ActionType;
  feedback: string | null;
  created_at: string;
}

export interface ChatMessage {
  id: string;
  user_id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
}

export interface PackagesResponse {
  packages: VacationPackageRow[];
  nextCursor: string | null;
  hasMore: boolean;
  remainingCount: number;
}
