import { Link, useNavigate } from "react-router-dom";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Anchor, Calendar, MapPin, User, LogOut, Ticket } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { toast } from "sonner";

const SESSION_KEY = "atlas_session";

const Dashboard = () => {
  const navigate = useNavigate();

  // Mock user data - will be replaced with actual auth
  const sessionRaw = localStorage.getItem(SESSION_KEY);
  const user = sessionRaw ? JSON.parse(sessionRaw) : { name: "Guest User", email: "guest@example.com", phone: "+91 98765 43210" };

  const upcomingBookings = [
    {
      id: "BK001",
      route: "Ernakulam to Vypeen",
      ferry: "MV Kerala Pride",
      date: "2025-10-20",
      time: "08:00 AM",
      seats: ["A12", "A13"],
      passengers: 2,
      status: "Confirmed",
      amount: 100,
    },
  ];

  const pastBookings = [
    {
      id: "BK002",
      route: "Fort Kochi to Mattancherry",
      ferry: "MV Coconut Cruiser",
      date: "2025-10-05",
      time: "02:00 PM",
      seats: ["B5"],
      passengers: 1,
      status: "Completed",
      amount: 30,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Header */}
      <section className="bg-gradient-to-r from-primary to-secondary text-white py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2">My Dashboard</h1>
              <p className="text-lg">Welcome back, {user.name}!</p>
            </div>
            <Button
              variant="outline"
              className="bg-white/10 border-white hover:bg-white/20 text-white"
              onClick={() => { localStorage.removeItem(SESSION_KEY); toast.success("Signed out"); navigate("/"); }}
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </section>

      {/* Profile Summary */}
      <section className="py-8 bg-muted/20">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-primary/10 rounded-full">
                    <User className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Name</p>
                    <p className="font-semibold">{user.name}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-secondary/10 rounded-full">
                    <Ticket className="h-6 w-6 text-secondary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Bookings</p>
                    <p className="font-semibold text-2xl">{upcomingBookings.length + pastBookings.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-accent/10 rounded-full">
                    <Calendar className="h-6 w-6 text-accent" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Upcoming Trips</p>
                    <p className="font-semibold text-2xl">{upcomingBookings.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Upcoming Bookings */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">Upcoming Bookings</h2>
              <Link to="/booking">
                <Button>Book New Trip</Button>
              </Link>
            </div>

            {upcomingBookings.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Anchor className="h-16 w-16 mx-auto mb-4 text-muted-foreground/50" />
                  <p className="text-lg text-muted-foreground mb-4">No upcoming bookings</p>
                  <Link to="/booking">
                    <Button>Book Your First Trip</Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {upcomingBookings.map((booking) => (
                  <Card key={booking.id} className="hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-3">
                            <h3 className="text-xl font-bold">{booking.route}</h3>
                            <Badge className="bg-green-500">{booking.status}</Badge>
                          </div>
                          <div className="space-y-2 text-sm text-muted-foreground">
                            <div className="flex items-center">
                              <Anchor className="h-4 w-4 mr-2" />
                              <span>{booking.ferry}</span>
                            </div>
                            <div className="flex items-center">
                              <Calendar className="h-4 w-4 mr-2" />
                              <span>{booking.date} at {booking.time}</span>
                            </div>
                            <div className="flex items-center">
                              <MapPin className="h-4 w-4 mr-2" />
                              <span>Seats: {booking.seats.join(", ")}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-3">
                          <p className="text-sm text-muted-foreground">Booking ID: {booking.id}</p>
                          <p className="text-2xl font-bold text-primary">₹{booking.amount}</p>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm">View Details</Button>
                            <Button variant="destructive" size="sm">Cancel</Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Past Bookings */}
      <section className="py-12 bg-muted/20">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl">
            <h2 className="text-2xl font-bold mb-6">Past Bookings</h2>

            {pastBookings.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <p className="text-muted-foreground">No past bookings</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {pastBookings.map((booking) => (
                  <Card key={booking.id}>
                    <CardContent className="p-6">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 opacity-75">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-3">
                            <h3 className="text-lg font-bold">{booking.route}</h3>
                            <Badge variant="outline">{booking.status}</Badge>
                          </div>
                          <div className="space-y-1 text-sm text-muted-foreground">
                            <div className="flex items-center">
                              <Calendar className="h-4 w-4 mr-2" />
                              <span>{booking.date} at {booking.time}</span>
                            </div>
                            <div className="flex items-center">
                              <MapPin className="h-4 w-4 mr-2" />
                              <span>Seats: {booking.seats.join(", ")}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <p className="text-sm text-muted-foreground">₹{booking.amount}</p>
                          <Button variant="ghost" size="sm">View Details</Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Dashboard;
