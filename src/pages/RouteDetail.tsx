import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { MapPin, Clock, DollarSign, Anchor, Users, ArrowLeft } from "lucide-react";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ferry1 from "@/assets/ferry-1.jpg";
import ferry2 from "@/assets/ferry-2.jpg";
import ferry3 from "@/assets/ferry-3.jpg";
import { fetchRouteById, type Route } from "@/lib/api";

const imageMap: Record<string, string> = {
  "ferry-1": ferry1,
  "ferry-2": ferry2,
  "ferry-3": ferry3,
};

const formatDuration = (minutes: number) => {
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  const hourLabel = `${hrs} hr${hrs > 1 ? "s" : ""}`;
  return mins > 0 ? `${hourLabel} ${mins} min` : hourLabel;
};

const RouteDetail = () => {
  const { id } = useParams<{ id: string }>();

  const {
    data: route,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["route", id],
    queryFn: () => fetchRouteById(id ?? ""),
    enabled: Boolean(id),
  });

  const heroImage = useMemo(() => {
    if (!route) {
      return ferry1;
    }
    return imageMap[route.imageKey] ?? ferry1;
  }, [route]);

  const schedule = route?.schedule ?? [];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <section
        className="relative h-[400px] flex items-end"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.6)), url(${heroImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="container mx-auto px-4 pb-12 text-white">
          <Link to="/routes">
            <Button variant="ghost" className="text-white hover:bg-white/20 mb-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Routes
            </Button>
          </Link>
          {isLoading && <h1 className="text-3xl font-semibold">Loading route...</h1>}
          {isError && (
            <div className="text-destructive">
              {error instanceof Error ? error.message : "Unable to load route."}
            </div>
          )}
          {!isLoading && !isError && route && (
            <>
              <h1 className="text-4xl md:text-5xl font-bold mb-3">{route.name}</h1>
              <p className="text-xl">
                {route.departure} → {route.arrival}
              </p>
            </>
          )}
        </div>
      </section>

      <section className="py-12 bg-background flex-1">
        <div className="container mx-auto px-4">
          {isLoading && (
            <div className="text-center py-12 text-muted-foreground">Loading route details...</div>
          )}

          {isError && (
            <div className="text-center py-12 text-destructive">
              {error instanceof Error ? error.message : "Unable to load route."}
            </div>
          )}

          {!isLoading && !isError && !route && (
            <div className="text-center py-12 text-muted-foreground">Route not found.</div>
          )}

          {!isLoading && !isError && route && (
            <div className="max-w-5xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center space-x-3">
                      <div className="p-3 bg-primary/10 rounded-full">
                        <MapPin className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Distance</p>
                        <p className="text-xl font-bold">{route.distanceKm} km</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center space-x-3">
                      <div className="p-3 bg-secondary/10 rounded-full">
                        <Clock className="h-6 w-6 text-secondary" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Duration</p>
                        <p className="text-xl font-bold">{formatDuration(route.durationMinutes)}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center space-x-3">
                      <div className="p-3 bg-accent/10 rounded-full">
                        <DollarSign className="h-6 w-6 text-accent" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Starting Price</p>
                        <p className="text-xl font-bold">₹{route.basePrice}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card className="mb-12">
                <CardContent className="pt-6">
                  <h2 className="text-2xl font-bold mb-4">About This Route</h2>
                  <p className="text-muted-foreground leading-relaxed">{route.description}</p>
                </CardContent>
              </Card>

              <div className="mb-12">
                <h2 className="text-2xl font-bold mb-6">Operating Ferries</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {route.boats.length === 0 && (
                    <Card>
                      <CardContent className="py-6 text-muted-foreground text-center">
                        No boats assigned to this route yet.
                      </CardContent>
                    </Card>
                  )}
                  {route.boats.map((boat) => (
                    <Card key={boat.id}>
                      <CardContent className="pt-6">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h3 className="text-xl font-bold mb-2">{boat.name}</h3>
                            <Badge variant="outline">{boat.type}</Badge>
                          </div>
                          <div className="flex items-center text-muted-foreground">
                            <Users className="h-4 w-4 mr-1" />
                            <span className="text-sm">{boat.capacity} seats</span>
                          </div>
                        </div>
                        {boat.amenities.length > 0 && (
                          <div>
                            <p className="text-sm font-semibold mb-2">Amenities:</p>
                            <div className="flex flex-wrap gap-2">
                              {boat.amenities.map((amenity) => (
                                <Badge key={amenity} variant="secondary" className="text-xs">
                                  {amenity}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                        <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
                          <Anchor className="h-4 w-4" />
                          <span className="capitalize">Status: {boat.status.replace(/_/g, " ")}</span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              <Card>
                <CardContent className="pt-6">
                  <h2 className="text-2xl font-bold mb-6">Today's Schedule</h2>
                  {schedule.length === 0 ? (
                    <div className="text-muted-foreground">No schedule information available.</div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {schedule.map((slot) => (
                        <div
                          key={slot.time}
                          className="flex items-center justify-between p-4 border border-border rounded-lg hover:border-primary transition-colors"
                        >
                          <div>
                            <p className="font-bold text-lg">{slot.time}</p>
                            <p className="text-sm text-muted-foreground">{slot.availableSeats} seats available</p>
                          </div>
                          <Link to="/booking" state={{ routeId: route.id, selectedTime: slot.time }}>
                            <Button size="sm">Book</Button>
                          </Link>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <div className="mt-8 text-center">
                <Link to="/booking" state={{ routeId: route.id }}>
                  <Button size="lg" className="px-12">
                    Book This Route Now
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default RouteDetail;
