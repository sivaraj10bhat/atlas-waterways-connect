import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Search, Shield, DollarSign, MapPin, Clock, Users, CheckCircle } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import heroImage from "@/assets/hero-ferry.jpg";
import ferry1 from "@/assets/ferry-1.jpg";
import ferry2 from "@/assets/ferry-2.jpg";
import ferry3 from "@/assets/ferry-3.jpg";

const Index = () => {
  const features = [
    {
      icon: Shield,
      title: "Safe Travel",
      description: "Coast Guard certified ferries with experienced crew and modern safety equipment",
    },
    {
      icon: DollarSign,
      title: "Affordable Prices",
      description: "Competitive rates with transparent pricing and no hidden charges",
    },
    {
      icon: MapPin,
      title: "Scenic Routes",
      description: "Travel through Kerala's breathtaking backwaters and coastal waterways",
    },
    {
      icon: Search,
      title: "Easy Booking",
      description: "Book tickets online in minutes with instant confirmation",
    },
  ];

  const routes = [
    {
      name: "Ernakulam to Vypeen",
      distance: "8 km",
      duration: "25 min",
      price: "₹50",
      image: ferry1,
    },
    {
      name: "Fort Kochi to Mattancherry",
      distance: "5 km",
      duration: "15 min",
      price: "₹30",
      image: ferry2,
    },
    {
      name: "Alappuzha to Kottayam",
      distance: "35 km",
      duration: "90 min",
      price: "₹150",
      image: ferry3,
    },
  ];

  const testimonials = [
    {
      name: "Priya Menon",
      location: "Kochi",
      text: "Atlas Waterways made my daily commute so much easier! The ferries are comfortable and always on time.",
      rating: 5,
    },
    {
      name: "Rajesh Kumar",
      location: "Alappuzha",
      text: "Booked tickets for my family trip online. The entire process was smooth and the journey was beautiful!",
      rating: 5,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Hero Section */}
      <section 
        className="relative h-[600px] flex items-center justify-center text-white overflow-hidden"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url(${heroImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="container mx-auto px-4 text-center z-10 animate-fade-in">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 drop-shadow-lg">
            Experience Kerala's Waterways
          </h1>
          <p className="text-xl md:text-2xl mb-8 max-w-2xl mx-auto">
            Book Your Journey Today - Safe, Scenic, and Affordable
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/routes">
              <Button size="lg" className="bg-accent hover:bg-accent-hover text-white text-lg px-8 py-6">
                Browse Routes
              </Button>
            </Link>
            <Link to="/booking">
              <Button size="lg" variant="outline" className="bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white border-white text-lg px-8 py-6">
                Book Now
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center mb-16">
            <h2 className="text-4xl font-bold mb-6">About Atlas Waterways</h2>
            <p className="text-lg text-muted-foreground leading-relaxed">
              For over a decade, Atlas Waterways has been Kerala's premier ferry service, connecting coastal towns
              and backwater destinations with safe, reliable, and comfortable transport. Our fleet of modern vessels
              serves thousands of passengers daily, from daily commuters to tourists exploring God's Own Country.
            </p>
            <p className="text-lg text-muted-foreground leading-relaxed mt-4">
              We pride ourselves on punctuality, safety, and providing an unforgettable journey through some of
              the world's most beautiful waterways.
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <Card className="text-center">
              <CardContent className="pt-6">
                <p className="text-4xl font-bold text-primary mb-2">12+</p>
                <p className="text-muted-foreground">Active Routes</p>
              </CardContent>
            </Card>
            <Card className="text-center">
              <CardContent className="pt-6">
                <p className="text-4xl font-bold text-primary mb-2">8</p>
                <p className="text-muted-foreground">Modern Ferries</p>
              </CardContent>
            </Card>
            <Card className="text-center">
              <CardContent className="pt-6">
                <p className="text-4xl font-bold text-primary mb-2">500K+</p>
                <p className="text-muted-foreground">Annual Passengers</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Featured Routes */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-12">Popular Routes</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {routes.map((route, index) => (
              <Card key={index} className="overflow-hidden hover:shadow-xl transition-shadow duration-300 group">
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={route.image}
                    alt={route.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                </div>
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold mb-4">{route.name}</h3>
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4 mr-2" />
                      <span>{route.distance}</span>
                    </div>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Clock className="h-4 w-4 mr-2" />
                      <span>{route.duration}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-2xl font-bold text-primary">From {route.price}</p>
                    <Link to="/booking">
                      <Button>Book Now</Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="text-center mt-12">
            <Link to="/routes">
              <Button variant="outline" size="lg">
                View All Routes
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-12">Why Choose Atlas Waterways</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="text-center p-6 hover:shadow-lg transition-shadow">
                <CardContent className="pt-6">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 text-primary mb-4">
                    <feature.icon className="h-8 w-8" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-gradient-to-b from-primary/5 to-transparent">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-12">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary text-white text-2xl font-bold mb-4">
                1
              </div>
              <h3 className="text-xl font-bold mb-3">Search Routes</h3>
              <p className="text-muted-foreground">
                Browse available routes and ferry schedules for your desired journey
              </p>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-secondary text-white text-2xl font-bold mb-4">
                2
              </div>
              <h3 className="text-xl font-bold mb-3">Select Seats</h3>
              <p className="text-muted-foreground">
                Choose your preferred seats and enter passenger details
              </p>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-accent text-white text-2xl font-bold mb-4">
                3
              </div>
              <h3 className="text-xl font-bold mb-3">Secure Payment</h3>
              <p className="text-muted-foreground">
                Complete payment and receive instant booking confirmation
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-12">What Our Customers Say</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="p-6">
                <CardContent className="pt-6">
                  <div className="flex mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <CheckCircle key={i} className="h-5 w-5 text-accent fill-current" />
                    ))}
                  </div>
                  <p className="text-muted-foreground mb-4 italic">"{testimonial.text}"</p>
                  <div>
                    <p className="font-bold">{testimonial.name}</p>
                    <p className="text-sm text-muted-foreground">{testimonial.location}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary to-secondary text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-6">Ready to Start Your Journey?</h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Book your ferry tickets today and experience the beauty of Kerala's waterways
          </p>
          <Link to="/booking">
            <Button size="lg" variant="outline" className="bg-white text-primary hover:bg-white/90 text-lg px-8 py-6">
              Book Your Ferry Today
            </Button>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;