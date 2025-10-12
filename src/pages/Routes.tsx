import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { MapPin, Clock, DollarSign, Anchor } from "lucide-react";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import ferry1 from "@/assets/ferry-1.jpg";
import ferry2 from "@/assets/ferry-2.jpg";
import ferry3 from "@/assets/ferry-3.jpg";
import type { Route } from "@/lib/api";
import { fetchRoutes } from "@/lib/api";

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
  const hoursLabel = `${hrs} hr${hrs > 1 ? "s" : ""}`;
  return mins > 0 ? `${hoursLabel} ${mins} min` : hoursLabel;
};

const formatBoats = (route: Route) => {
  if (!route.boats.length) {
    return "No boats assigned";
  }
  return route.boats.map((boat) => boat.name).join(", ");
};

const Routes = () => {
  const {
    data: routes,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["routes"],
    queryFn: fetchRoutes,
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <section className="bg-gradient-to-r from-primary to-secondary text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Ferry Routes</h1>
          <p className="text-xl max-w-2xl mx-auto">
            Explore our comprehensive network of ferry routes across Kerala's waterways
          </p>
        </div>
      </section>

      <section className="py-16 bg-background flex-1">
        <div className="container mx-auto px-4">
          {isLoading && (
            <div className="text-center py-12 text-muted-foreground">Loading routes...</div>
          )}

          {isError && (
            <div className="text-center py-12 text-destructive">
              {error instanceof Error ? error.message : "Failed to load routes."}
            </div>
          )}

          {!isLoading && !isError && routes && routes.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">No routes available yet.</div>
          )}

          {!isLoading && !isError && routes && routes.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {routes.map((route) => {
                const image = imageMap[route.imageKey] ?? ferry1;
                return (
                  <Card key={route.id} className="overflow-hidden hover:shadow-xl transition-all duration-300">
                    <div className="relative h-56 overflow-hidden">
                      <img src={image} alt={route.name} className="w-full h-full object-cover" />
                      <div className="absolute top-4 right-4 bg-accent text-white px-3 py-1 rounded-full text-sm font-semibold">
                        From ₹{route.basePrice}
                      </div>
                    </div>
                    <CardContent className="p-6">
                      <h3 className="text-2xl font-bold mb-4">{route.name}</h3>

                      <div className="space-y-3 mb-6">
                        <div className="flex items-start">
                          <MapPin className="h-5 w-5 mr-3 text-primary mt-0.5" />
                          <div>
                            <p className="font-semibold">Departure: {route.departure}</p>
                            <p className="text-sm text-muted-foreground">Arrival: {route.arrival}</p>
                          </div>
                        </div>

                        <div className="flex items-center">
                          <Clock className="h-5 w-5 mr-3 text-primary" />
                          <div>
                            <span className="font-semibold">{formatDuration(route.durationMinutes)}</span>
                            <span className="text-muted-foreground ml-2">• {route.distanceKm} km</span>
                          </div>
                        </div>

                        <div className="flex items-center">
                          <Anchor className="h-5 w-5 mr-3 text-secondary" />
                          <div className="text-sm">
                            <p className="font-semibold">Operating Ferries:</p>
                            <p className="text-muted-foreground">{formatBoats(route)}</p>
                          </div>
                        </div>

                        <div className="flex items-center">
                          <DollarSign className="h-5 w-5 mr-3 text-accent" />
                          <div>
                            <span className="text-muted-foreground">Frequency: </span>
                            <span className="font-semibold">{route.frequency}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-3">
                        <Link to={`/routes/${route.id}`} className="flex-1">
                          <Button variant="outline" className="w-full">
                            View Schedule
                          </Button>
                        </Link>
                        <Link to="/booking" state={{ routeId: route.id, departure: route.departure, arrival: route.arrival }} className="flex-1">
                          <Button className="w-full">Book Now</Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Can't Find Your Route?</h2>
          <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
            Contact us for more information about additional routes or custom charter services
          </p>
          <Link to="/contact">
            <Button size="lg" variant="outline">
              Contact Us
            </Button>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Routes;
