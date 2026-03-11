"use client";

import { Badge } from "@/components/ui/badge";
import type { Flight, Hotel, Activity } from "@/lib/types";

interface PackageDetailsProps {
  flights: Flight[];
  hotels: Hotel[];
  activities: Activity[];
}

export function PackageDetails({ flights, hotels, activities }: PackageDetailsProps) {
  return (
    <div className="space-y-4 pt-4 border-t">
      {/* Flights */}
      {flights.length > 0 && (
        <div>
          <h4 className="font-semibold text-sm mb-2">✈️ Flights</h4>
          <div className="space-y-2">
            {flights.map((flight, i) => (
              <div key={i} className="bg-muted rounded-lg p-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{flight.airline}</span>
                  <Badge variant="secondary" className="text-xs">
                    {flight.class}
                  </Badge>
                </div>
                <div className="text-muted-foreground mt-1">
                  {flight.from} → {flight.to}
                </div>
                <div className="flex justify-between mt-1 text-muted-foreground">
                  <span>{flight.departureTime} - {flight.arrivalTime}</span>
                  <span className="font-medium text-foreground">${flight.price}</span>
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  Duration: {flight.duration}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Hotels */}
      {hotels.length > 0 && (
        <div>
          <h4 className="font-semibold text-sm mb-2">🏨 Hotels</h4>
          <div className="space-y-2">
            {hotels.map((hotel, i) => (
              <div key={i} className="bg-muted rounded-lg p-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{hotel.name}</span>
                  <span className="text-yellow-500 text-xs">
                    {"★".repeat(Math.round(hotel.rating))}
                  </span>
                </div>
                <div className="text-muted-foreground mt-1">{hotel.location}</div>
                <div className="text-muted-foreground">
                  {hotel.nights} nights · ${hotel.pricePerNight}/night
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {hotel.checkIn} → {hotel.checkOut}
                </div>
                {hotel.amenities.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {hotel.amenities.map((a) => (
                      <Badge key={a} variant="outline" className="text-xs">
                        {a}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Activities */}
      {activities.length > 0 && (
        <div>
          <h4 className="font-semibold text-sm mb-2">🎯 Activities</h4>
          <div className="space-y-2">
            {activities.map((activity, i) => (
              <div key={i} className="bg-muted rounded-lg p-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{activity.name}</span>
                  <span className="font-medium">${activity.price}</span>
                </div>
                <div className="text-muted-foreground mt-1">{activity.description}</div>
                <div className="flex justify-between mt-1 text-xs text-muted-foreground">
                  <span>{activity.duration}</span>
                  <Badge variant="outline" className="text-xs">
                    {activity.category}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
