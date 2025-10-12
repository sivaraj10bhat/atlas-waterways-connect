import { Link, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Clock, DollarSign, Anchor, Users, ArrowLeft } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ferry1 from "@/assets/ferry-1.jpg";

const RouteDetail = () => {
  const { id } = useParams();

  // Mock data - will be replaced with actual data from database
  const route = {
    id: id,
    name: "Ernakulam to Vypeen",
    departure: "Ernakulam Main Jetty",
    arrival: "Vypeen Ferry Terminal",
    distance: "8 km",
    duration: "25 min",
    price: 50,
    image: ferry1,
    description: "Experience a scenic journey across the Vembanad Lake connecting Ernakulam with the beautiful island of Vypeen. This popular route offers stunning views of the harbor and backwaters.",
  };

  const ferries = [
    {
      name: "MV Kerala Pride",
      capacity: 200,
      type: "Standard",
      amenities: ["AC Cabin", "Restrooms", "Cafeteria"],
    },
    {
      name: "MV Backwater Express",
      capacity: 150,
      type: "Express",
      amenities: ["AC Cabin", "Premium Seating", "WiFi"],
    },
  ];

  const schedule = [
    { time: "06:00 AM", available: 45 },
    { time: "08:00 AM", available: 78 },
    { time: "10:00 AM", available: 120 },
    { time: "12:00 PM", available: 95 },
    { time: "02:00 PM", available: 110 },
    { time: "04:00 PM", available: 65 },
    { time: "06:00 PM", available: 40 },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Hero Image */}
      <section 
        className="relative h-[400px] flex items-end"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.6)), url(${route.image})`,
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
          <h1 className="text-4xl md:text-5xl font-bold mb-3">{route.name}</h1>
          <p className="text-xl">{route.departure} → {route.arrival}</p>
        </div>
      </section>

      {/* Route Info */}
      <section className="py-12 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center space-x-3">
                    <div className="p-3 bg-primary/10 rounded-full">
                      <MapPin className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Distance</p>
                      <p className="text-xl font-bold">{route.distance}</p>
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
                      <p className="text-xl font-bold">{route.duration}</p>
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
                      <p className="text-xl font-bold">₹{route.price}</p>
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

            {/* Operating Ferries */}
            <div className="mb-12">
              <h2 className="text-2xl font-bold mb-6">Operating Ferries</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {ferries.map((ferry, index) => (
                  <Card key={index}>
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-xl font-bold mb-2">{ferry.name}</h3>
                          <Badge variant="outline">{ferry.type}</Badge>
                        </div>
                        <div className="flex items-center text-muted-foreground">
                          <Users className="h-4 w-4 mr-1" />
                          <span className="text-sm">{ferry.capacity} seats</span>
                        </div>
                      </div>
                      <div>
                        <p className="text-sm font-semibold mb-2">Amenities:</p>
                        <div className="flex flex-wrap gap-2">
                          {ferry.amenities.map((amenity, i) => (
                            <Badge key={i} variant="secondary" className="text-xs">
                              {amenity}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Daily Schedule */}
            <Card>
              <CardContent className="pt-6">
                <h2 className="text-2xl font-bold mb-6">Today's Schedule</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {schedule.map((slot, index) => (
                    <div 
                      key={index}
                      className="flex items-center justify-between p-4 border border-border rounded-lg hover:border-primary transition-colors"
                    >
                      <div>
                        <p className="font-bold text-lg">{slot.time}</p>
                        <p className="text-sm text-muted-foreground">
                          {slot.available} seats available
                        </p>
                      </div>
                      <Link to="/booking">
                        <Button size="sm">Book</Button>
                      </Link>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <div className="mt-8 text-center">
              <Link to="/booking">
                <Button size="lg" className="px-12">
                  Book This Route Now
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default RouteDetail;