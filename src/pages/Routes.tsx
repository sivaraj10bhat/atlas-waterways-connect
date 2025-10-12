import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Clock, DollarSign, Anchor } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ferry1 from "@/assets/ferry-1.jpg";
import ferry2 from "@/assets/ferry-2.jpg";
import ferry3 from "@/assets/ferry-3.jpg";

const Routes = () => {
  const allRoutes = [
    {
      id: 1,
      name: "Ernakulam to Vypeen",
      departure: "Ernakulam Main Jetty",
      arrival: "Vypeen Ferry Terminal",
      distance: "8 km",
      duration: "25 min",
      price: "₹50",
      image: ferry1,
      ferries: ["MV Kerala Pride", "MV Backwater Express"],
      frequency: "Every 30 minutes",
    },
    {
      id: 2,
      name: "Fort Kochi to Mattancherry",
      departure: "Fort Kochi Pier",
      arrival: "Mattancherry Jetty",
      distance: "5 km",
      duration: "15 min",
      price: "₹30",
      image: ferry2,
      ferries: ["MV Coconut Cruiser"],
      frequency: "Every 20 minutes",
    },
    {
      id: 3,
      name: "Alappuzha to Kottayam",
      departure: "Alappuzha Boat Jetty",
      arrival: "Kottayam Kodimatha",
      distance: "35 km",
      duration: "90 min",
      price: "₹150",
      image: ferry3,
      ferries: ["MV Arabian Queen", "MV Vembanad Voyager"],
      frequency: "Every 2 hours",
    },
    {
      id: 4,
      name: "Kollam to Alappuzha",
      departure: "Kollam KSWTD Jetty",
      arrival: "Alappuzha Boat Jetty",
      distance: "42 km",
      duration: "110 min",
      price: "₹200",
      image: ferry1,
      ferries: ["MV Malabar Star"],
      frequency: "Twice daily",
    },
    {
      id: 5,
      name: "Munambam to Azhikkal",
      departure: "Munambam Ferry Point",
      arrival: "Azhikkal Terminal",
      distance: "12 km",
      duration: "35 min",
      price: "₹75",
      image: ferry2,
      ferries: ["MV Kerala Pride"],
      frequency: "Every hour",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Header */}
      <section className="bg-gradient-to-r from-primary to-secondary text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Ferry Routes</h1>
          <p className="text-xl max-w-2xl mx-auto">
            Explore our comprehensive network of ferry routes across Kerala's waterways
          </p>
        </div>
      </section>

      {/* Routes Grid */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {allRoutes.map((route) => (
              <Card key={route.id} className="overflow-hidden hover:shadow-xl transition-all duration-300">
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={route.image}
                    alt={route.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-4 right-4 bg-accent text-white px-3 py-1 rounded-full text-sm font-semibold">
                    From {route.price}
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
                        <span className="font-semibold">{route.duration}</span>
                        <span className="text-muted-foreground ml-2">• {route.distance}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center">
                      <Anchor className="h-5 w-5 mr-3 text-secondary" />
                      <div className="text-sm">
                        <p className="font-semibold">Operating Ferries:</p>
                        <p className="text-muted-foreground">{route.ferries.join(", ")}</p>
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
                    <Link to="/booking" className="flex-1">
                      <Button className="w-full">
                        Book Now
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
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