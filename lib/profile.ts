import { getSupabaseServer } from "./supabase";
import type { VacationPackageRow } from "./types";

interface WeightedPackage {
  pkg: VacationPackageRow;
  weight: number;
  actionType: string;
  feedback?: string;
}

function weightedSample(items: WeightedPackage[], count: number): WeightedPackage[] {
  if (items.length <= count) return items;

  const selected: WeightedPackage[] = [];
  const remaining = [...items];

  for (let i = 0; i < count && remaining.length > 0; i++) {
    const totalWeight = remaining.reduce((sum, item) => sum + item.weight, 0);
    let random = Math.random() * totalWeight;

    for (let j = 0; j < remaining.length; j++) {
      random -= remaining[j].weight;
      if (random <= 0) {
        selected.push(remaining[j]);
        remaining.splice(j, 1);
        break;
      }
    }
  }

  return selected;
}

export async function buildUserProfile(userId: string): Promise<string | null> {
  const supabase = getSupabaseServer();

  const { data: actions } = await supabase
    .from("user_actions")
    .select("*, vacation_packages(*)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(200);

  if (!actions || actions.length === 0) return null;

  const now = Date.now();
  const packageMap = new Map<string, WeightedPackage>();

  for (const action of actions) {
    const pkg = action.vacation_packages as unknown as VacationPackageRow;
    if (!pkg) continue;

    const ageDays = (now - new Date(action.created_at).getTime()) / (1000 * 60 * 60 * 24);
    const decayWeight = Math.exp(-0.1 * ageDays);

    const key = `${action.package_id}_${action.type}`;
    const existing = packageMap.get(key);

    if (!existing) {
      packageMap.set(key, {
        pkg,
        weight: decayWeight,
        actionType: action.type,
        feedback: action.feedback || undefined,
      });
    } else {
      existing.weight += decayWeight;
    }
  }

  // Check for viewed_details to boost weights
  const viewedIds = new Set(
    actions.filter((a) => a.type === "viewed_details").map((a) => a.package_id)
  );

  for (const [, item] of packageMap) {
    if (viewedIds.has(item.pkg.id) && item.actionType !== "viewed_details") {
      item.weight *= 2;
    }
  }

  const allItems = Array.from(packageMap.values());
  const interested = weightedSample(
    allItems.filter((i) => i.actionType === "interested"),
    3
  );
  const notInterested = weightedSample(
    allItems.filter((i) => i.actionType === "not_interested"),
    3
  );
  const withFeedback = weightedSample(
    allItems.filter((i) => i.actionType === "feedback" && i.feedback),
    3
  );

  if (interested.length === 0 && notInterested.length === 0 && withFeedback.length === 0) {
    return null;
  }

  let context = "## User Preference Profile\n\n";

  if (interested.length > 0) {
    context += "### Packages they liked:\n";
    for (const item of interested) {
      context += `- "${item.pkg.title}": ${item.pkg.description}\n`;
    }
    context += "\n";
  }

  if (notInterested.length > 0) {
    context += "### Packages they disliked:\n";
    for (const item of notInterested) {
      context += `- "${item.pkg.title}": ${item.pkg.description}\n`;
    }
    context += "\n";
  }

  if (withFeedback.length > 0) {
    context += "### Direct feedback:\n";
    for (const item of withFeedback) {
      context += `- On "${item.pkg.title}": "${item.feedback}"\n`;
    }
    context += "\n";
  }

  return context;
}
