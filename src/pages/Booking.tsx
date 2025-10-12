import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { toast } from "sonner";

const Booking = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    from: "",
    to: "",
    date: "",
    passengers: "1",
  });

  const locations = [
    "Ernakulam",
    "Vypeen",
    "Fort Kochi",
    "Mattancherry",
    "Alappuzha",
    "Kottayam",
    "Kollam",
    "Munambam",
    "Azhikkal",
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.from || !formData.to || !formData.date) {
      toast.error("Please fill in all fields");
      return;
    }
    if (formData.from === formData.to) {
      toast.error("Departure and destination cannot be the same");
      return;
    }
    toast.success("Searching for available ferries...");
    setTimeout(() => setStep(2), 1000);
  };

  const mockFerries = [
    {
      id: 1,
      name: "MV Kerala Pride",
      time: "08:00 AM",
      available: 45,
      total: 200,
      price: 50,
    },
    {
      id: 2,
      name: "MV Backwater Express",
      time: "10:30 AM",
      available: 78,
      total: 150,
      price: 50,
    },
    {
      id: 3,
      name: "MV Coconut Cruiser",
      time: "02:00 PM",
      available: 120,
      total: 180,
      price: 50,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Header */}
      <section className="bg-gradient-to-r from-primary to-secondary text-white py-12">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold mb-2">Book Your Ferry</h1>
          <p className="text-lg">Simple, fast, and secure booking</p>
        </div>
      </section>

      {/* Progress Steps */}
      <section className="py-8 bg-muted/20">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-center space-x-4 md:space-x-8">
            <div className={`flex items-center ${step >= 1 ? 'text-primary' : 'text-muted-foreground'}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${step >= 1 ? 'bg-primary text-white' : 'bg-muted'}`}>
                1
              </div>
              <span className="ml-2 hidden md:inline">Search</span>
            </div>
            <div className="h-0.5 w-12 md:w-24 bg-border"></div>
            <div className={`flex items-center ${step >= 2 ? 'text-primary' : 'text-muted-foreground'}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${step >= 2 ? 'bg-primary text-white' : 'bg-muted'}`}>
                2
              </div>
              <span className="ml-2 hidden md:inline">Select Ferry</span>
            </div>
            <div className="h-0.5 w-12 md:w-24 bg-border"></div>
            <div className={`flex items-center ${step >= 3 ? 'text-primary' : 'text-muted-foreground'}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${step >= 3 ? 'bg-primary text-white' : 'bg-muted'}`}>
                3
              </div>
              <span className="ml-2 hidden md:inline">Payment</span>
            </div>
          </div>
        </div>
      </section>

      {/* Step 1: Search */}
      {step === 1 && (
        <section className="py-16 flex-1">
          <div className="container mx-auto px-4">
            <Card className="max-w-2xl mx-auto">
              <CardHeader>
                <CardTitle className="text-2xl">Search for Ferries</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSearch} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="from">From</Label>
                      <select
                        id="from"
                        className="w-full mt-1.5 px-3 py-2 border border-input rounded-md bg-background"
                        value={formData.from}
                        onChange={(e) => setFormData({ ...formData, from: e.target.value })}
                      >
                        <option value="">Select departure</option>
                        {locations.map((loc) => (
                          <option key={loc} value={loc}>{loc}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <Label htmlFor="to">To</Label>
                      <select
                        id="to"
                        className="w-full mt-1.5 px-3 py-2 border border-input rounded-md bg-background"
                        value={formData.to}
                        onChange={(e) => setFormData({ ...formData, to: e.target.value })}
                      >
                        <option value="">Select destination</option>
                        {locations.map((loc) => (
                          <option key={loc} value={loc}>{loc}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="date">Journey Date</Label>
                      <div className="relative">
                        <Input
                          id="date"
                          type="date"
                          value={formData.date}
                          onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                          min={new Date().toISOString().split('T')[0]}
                          className="mt-1.5"
                        />
                        <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="passengers">Number of Passengers</Label>
                      <Input
                        id="passengers"
                        type="number"
                        min="1"
                        max="10"
                        value={formData.passengers}
                        onChange={(e) => setFormData({ ...formData, passengers: e.target.value })}
                        className="mt-1.5"
                      />
                    </div>
                  </div>

                  <Button type="submit" size="lg" className="w-full">
                    Search Ferries
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </section>
      )}

      {/* Step 2: Select Ferry */}
      {step === 2 && (
        <section className="py-16 flex-1 bg-muted/10">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <div className="mb-8">
                <h2 className="text-2xl font-bold mb-2">Available Ferries</h2>
                <p className="text-muted-foreground">
                  {formData.from} to {formData.to} on {formData.date}
                </p>
                <Button
                  variant="ghost"
                  onClick={() => setStep(1)}
                  className="mt-2"
                >
                  ← Change Search
                </Button>
              </div>

              <div className="space-y-4">
                {mockFerries.map((ferry) => (
                  <Card key={ferry.id} className="hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex-1">
                          <h3 className="text-xl font-bold mb-2">{ferry.name}</h3>
                          <p className="text-2xl font-bold text-primary mb-2">
                            Departure: {ferry.time}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Available Seats: {ferry.available}/{ferry.total}
                          </p>
                        </div>
                        <div className="flex flex-col items-end gap-3">
                          <p className="text-3xl font-bold text-primary">₹{ferry.price}</p>
                          <Button
                            size="lg"
                            onClick={() => {
                              toast.success(`Selected ${ferry.name}`);
                              setStep(3);
                            }}
                          >
                            Select Seats
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Step 3: Booking (Payment Integration Needed) */}
      {step === 3 && (
        <section className="py-16 flex-1">
          <div className="container mx-auto px-4">
            <Card className="max-w-2xl mx-auto">
              <CardHeader>
                <CardTitle className="text-2xl">Complete Your Booking</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <p className="text-lg text-muted-foreground mb-6">
                    Authentication required to complete booking. Please sign in to continue.
                  </p>
                  <Button size="lg" onClick={() => window.location.href = '/auth'}>
                    Sign In to Continue
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
};

export default Booking;