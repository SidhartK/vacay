"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import { usePackages } from "@/hooks/use-packages";
import { PackageCard } from "./package-card";
import { PackageSkeleton } from "./package-skeleton";
import { Button } from "@/components/ui/button";

export function PackageFeed() {
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isError,
    triggerGeneration,
  } = usePackages();

  const [isGenerating, setIsGenerating] = useState(false);
  const [initialLoadDone, setInitialLoadDone] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  // Initial generation: generate 50 packages if none exist
  useEffect(() => {
    if (initialLoadDone) return;
    if (isLoading) return;

    const allPackages = data?.pages.flatMap((p) => p.packages) || [];
    if (allPackages.length === 0 && !isGenerating) {
      setIsGenerating(true);
      // Generate two batches of 25
      Promise.all([triggerGeneration(25), triggerGeneration(25)])
        .finally(() => {
          setIsGenerating(false);
          setInitialLoadDone(true);
        });
    } else {
      setInitialLoadDone(true);
    }
  }, [isLoading, data, triggerGeneration, isGenerating, initialLoadDone]);

  // Infinite scroll via IntersectionObserver
  const handleIntersect = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
        fetchNextPage();
      }
    },
    [fetchNextPage, hasNextPage, isFetchingNextPage]
  );

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(handleIntersect, {
      rootMargin: "400px",
    });

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [handleIntersect]);

  const allPackages = data?.pages.flatMap((p) => p.packages) || [];

  if (isGenerating) {
    return (
      <div className="space-y-6">
        <div className="text-center py-8">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary mb-4" />
          <p className="text-muted-foreground">Generating your first vacation packages...</p>
          <p className="text-sm text-muted-foreground mt-1">This may take a moment</p>
        </div>
        {Array.from({ length: 3 }).map((_, i) => (
          <PackageSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="text-center py-12">
        <p className="text-destructive mb-4">Failed to load packages</p>
        <Button onClick={() => window.location.reload()}>Retry</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {allPackages.map((pkg) => (
        <PackageCard key={pkg.id} pkg={pkg} />
      ))}

      {/* Sentinel for infinite scroll */}
      <div ref={sentinelRef} />

      {isFetchingNextPage && (
        <div className="space-y-6">
          {Array.from({ length: 2 }).map((_, i) => (
            <PackageSkeleton key={i} />
          ))}
        </div>
      )}

      {!hasNextPage && allPackages.length > 0 && (
        <p className="text-center text-sm text-muted-foreground py-4">
          You&apos;ve seen all available packages. More are being generated...
        </p>
      )}
    </div>
  );
}
