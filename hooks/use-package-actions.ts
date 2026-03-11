"use client";

import { useMutation } from "@tanstack/react-query";
import { useUserId } from "./use-user-id";
import type { ActionType } from "@/lib/types";

export function usePackageActions() {
  const userId = useUserId();

  const logAction = useMutation({
    mutationFn: async ({
      packageId,
      type,
      feedback,
    }: {
      packageId: string;
      type: ActionType;
      feedback?: string;
    }) => {
      if (!userId) return;

      const res = await fetch("/api/actions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, packageId, type, feedback }),
      });

      if (!res.ok) throw new Error("Failed to log action");
      return res.json();
    },
  });

  return { logAction };
}
