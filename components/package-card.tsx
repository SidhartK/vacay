"use client";

import { useState } from "react";
import Image from "next/image";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PackageActions } from "./package-actions";
import { PackageDetails } from "./package-details";
import type { VacationPackageRow } from "@/lib/types";

interface PackageCardProps {
  pkg: VacationPackageRow;
}

export function PackageCard({ pkg }: PackageCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <Card className="overflow-hidden">
      <div className="relative h-48 w-full bg-muted">
        <Image
          src={pkg.image_path}
          alt={pkg.title}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          onError={(e) => {
            // Hide broken image
            (e.target as HTMLImageElement).style.display = "none";
          }}
        />
      </div>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <CardTitle className="text-lg leading-tight">{pkg.title}</CardTitle>
          <span className="text-lg font-bold text-primary whitespace-nowrap ml-2">
            ${pkg.total_price.toLocaleString()}
          </span>
        </div>
        <CardDescription className="line-clamp-2">{pkg.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <PackageActions
          packageId={pkg.id}
          onToggleDetails={() => setIsExpanded(!isExpanded)}
          isExpanded={isExpanded}
        />
        {isExpanded && (
          <PackageDetails
            flights={pkg.flights}
            hotels={pkg.hotels}
            activities={pkg.activities}
          />
        )}
      </CardContent>
    </Card>
  );
}
