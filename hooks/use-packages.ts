"use client";

import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import type { PackagesResponse } from "@/lib/types";
import { useUserId } from "./use-user-id";

export function usePackages() {
  const userId = useUserId();
  const queryClient = useQueryClient();

  const query = useInfiniteQuery<PackagesResponse>({
    queryKey: ["packages"],
    queryFn: async ({ pageParam }) => {
      const params = new URLSearchParams({ limit: "10" });
      if (pageParam) params.set("cursor", pageParam as string);

      const res = await fetch(`/api/packages?${params}`, {
        headers: userId ? { "x-user-id": userId } : {},
      });

      if (!res.ok) throw new Error("Failed to fetch packages");
      return res.json();
    },
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.nextCursor : undefined),
  });

  const triggerGeneration = async (batchSize = 25) => {
    await fetch("/api/packages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(userId ? { "x-user-id": userId } : {}),
      },
      body: JSON.stringify({ batchSize }),
    });
    queryClient.invalidateQueries({ queryKey: ["packages"] });
  };

  return { ...query, triggerGeneration };
}
