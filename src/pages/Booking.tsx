import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { toast } from "sonner";
import {
  fetchLocations,
  searchAvailabilityApi,
  submitPaymentApi,
  type SearchOption,
  type SearchResult,
  type PaymentPayload,
} from "@/lib/api";

const todayStr = () => new Date().toISOString().split("T")[0];

const Booking = () => {
  const location = useLocation();
  const routeState = (location.state as { routeId?: string; departure?: string; arrival?: string; selectedTime?: string } | null) ?? null;

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [formData, setFormData] = useState({
    from: "",
    to: "",
    date: todayStr(),
    passengers: "1",
  });
  const passengersNum = useMemo(() => Number(formData.passengers || 1), [formData.passengers]);

  const { data: locations, isLoading: locationsLoading } = useQuery({
    queryKey: ["locations"],
    queryFn: fetchLocations,
  });

  useEffect(() => {
    if (routeState?.departure && routeState?.arrival) {
      setFormData((prev) => ({ ...prev, from: routeState.departure!, to: routeState.arrival! }));
    }
  }, [routeState?.departure, routeState?.arrival]);

  const [results, setResults] = useState<SearchResult[]>([]);
  const [selected, setSelected] = useState<{ result: SearchResult; option: SearchOption } | null>(null);

  const searchMutation = useMutation({
    mutationFn: searchAvailabilityApi,
    onSuccess: (data) => {
      setResults(data);
      if (data.length === 0) {
        toast.info("No options found for your query");
      } else {
        toast.success("Found available ferries");
        setStep(2);
      }
    },
    onError: (err: any) => {
      toast.error(err?.message ?? "Search failed");
    },
  });

  const paymentMutation = useMutation({
    mutationFn: submitPaymentApi,
    onSuccess: (resp) => {
      toast.success("Payment successful");
      setPaymentResponse(resp);
      setStep(4);
    },
    onError: (err: any) => {
      toast.error(err?.message ?? "Payment failed");
    },
  });

  const [method, setMethod] = useState<"card" | "upi">("card");
  const [card, setCard] = useState({ name: "", number: "", expiry: "", cvv: "" });
  const [upi, setUpi] = useState({ id: "" });
  const [paymentResponse, setPaymentResponse] = useState<any>(null);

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
    searchMutation.mutate({
      from: formData.from,
      to: formData.to,
      date: formData.date,
      passengers: passengersNum,
    });
  };

  const totalPrice = selected?.option.totalPrice ?? 0;

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;

    if (method === "card") {
      const digits = card.number.replace(/[^0-9]/g, "");
      if (digits.length !== 16 || !digits.startsWith("4")) {
        toast.error("Card number must be 16 digits and start with 4 (Visa)");
        return;
      }
      if (!/^\d{2}\/\d{2}$/.test(card.expiry)) {
        toast.error("Expiry must be in MM/YY format");
        return;
      }
      if (!/^\d{3}$/.test(card.cvv)) {
        toast.error("CVV must be 3 digits");
        return;
      }
    }

    const payload: PaymentPayload = {
      amount: totalPrice,
      method,
      bookingReference: `BK-${Date.now()}`,
      customerName: card.name || "Guest",
      routeId: selected.result.route.id,
      card:
        method === "card"
          ? {
              ...card,
              number: card.number.replace(/\s+/g, ""),
            }
          : undefined,
      upi: method === "upi" ? upi : undefined,
    };

    paymentMutation.mutate(payload);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <section className="bg-gradient-to-r from-primary to-secondary text-white py-12">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold mb-2">Book Your Ferry</h1>
          <p className="text-lg">Simple, fast, and secure booking</p>
        </div>
      </section>

      <section className="py-8 bg-muted/20">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-center space-x-4 md:space-x-8">
            <div className={`flex items-center ${step >= 1 ? "text-primary" : "text-muted-foreground"}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${step >= 1 ? "bg-primary text-white" : "bg-muted"}`}>
                1
              </div>
              <span className="ml-2 hidden md:inline">Search</span>
            </div>
            <div className="h-0.5 w-12 md:w-24 bg-border"></div>
            <div className={`flex items-center ${step >= 2 ? "text-primary" : "text-muted-foreground"}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${step >= 2 ? "bg-primary text-white" : "bg-muted"}`}>
                2
              </div>
              <span className="ml-2 hidden md:inline">Select Ferry</span>
            </div>
            <div className="h-0.5 w-12 md:w-24 bg-border"></div>
            <div className={`flex items-center ${step >= 3 ? "text-primary" : "text-muted-foreground"}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${step >= 3 ? "bg-primary text-white" : "bg-muted"}`}>
                3
              </div>
              <span className="ml-2 hidden md:inline">Payment</span>
            </div>
            <div className="h-0.5 w-12 md:w-24 bg-border"></div>
            <div className={`flex items-center ${step >= 4 ? "text-primary" : "text-muted-foreground"}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${step >= 4 ? "bg-primary text-white" : "bg-muted"}`}>
                4
              </div>
              <span className="ml-2 hidden md:inline">Success</span>
            </div>
          </div>
        </div>
      </section>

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
                        {(locations?.departures ?? []).map((loc) => (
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
                        {(locations?.arrivals ?? []).map((loc) => (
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
                          min={todayStr()}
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

                  <Button type="submit" size="lg" className="w-full" disabled={locationsLoading || searchMutation.isPending}>
                    {searchMutation.isPending ? "Searching..." : "Search Ferries"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="py-16 flex-1 bg-muted/10">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <div className="mb-8">
                <h2 className="text-2xl font-bold mb-2">Available Ferries</h2>
                <p className="text-muted-foreground">
                  {formData.from} to {formData.to} on {formData.date} • {passengersNum} passenger{passengersNum > 1 ? "s" : ""}
                </p>
                <Button variant="ghost" onClick={() => setStep(1)} className="mt-2">← Change Search</Button>
              </div>

              {results.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center text-muted-foreground">No results</CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {results.map((r) => (
                    <Card key={r.route.id} className="hover:shadow-lg transition-shadow">
                      <CardContent className="p-6">
                        <div className="mb-4">
                          <h3 className="text-xl font-bold">{r.route.name}</h3>
                          <p className="text-sm text-muted-foreground">{r.route.departure} → {r.route.arrival}</p>
                        </div>
                        <div className="grid gap-4">
                          {r.options.map((opt) => (
                            <div key={opt.optionId} className="flex items-center justify-between p-4 border border-border rounded-lg">
                              <div>
                                <p className="text-lg font-semibold">{opt.time} • {opt.availableSeats} seats left</p>
                                <p className="text-sm text-muted-foreground">₹{opt.pricePerPassenger} per passenger • Total ₹{opt.totalPrice}</p>
                              </div>
                              <Button
                                onClick={() => {
                                  setSelected({ result: r, option: opt });
                                  setStep(3);
                                }}
                              >
                                Select
                              </Button>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {step === 3 && selected && (
        <section className="py-16 flex-1">
          <div className="container mx-auto px-4">
            <Card className="max-w-2xl mx-auto">
              <CardHeader>
                <CardTitle className="text-2xl">Complete Your Booking</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="mb-6 text-sm text-muted-foreground">
                  <div>{selected.result.route.name}</div>
                  <div>{selected.option.time} on {formData.date} • {passengersNum} passenger{passengersNum > 1 ? "s" : ""}</div>
                  <div className="font-semibold text-foreground mt-2">Total: ₹{totalPrice}</div>
                </div>

                <div className="mb-4 flex gap-2">
                  <Button type="button" variant={method === "card" ? "default" : "outline"} onClick={() => setMethod("card")}>Card</Button>
                  <Button type="button" variant={method === "upi" ? "default" : "outline"} onClick={() => setMethod("upi")}>UPI</Button>
                </div>

                <form onSubmit={handlePay} className="space-y-4" noValidate>
                  {method === "card" ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="md:col-span-2">
                        <Label htmlFor="name">Name on Card</Label>
                        <Input id="name" value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })} required />
                      </div>
                      <div className="md:col-span-2">
                        <Label htmlFor="number">Card Number</Label>
                        <Input
                        id="number"
                        inputMode="numeric"
                        maxLength={19}
                        placeholder="Starts with 4 (Visa)"
                        value={(() => {
                          const digits = card.number.replace(/[^0-9]/g, "");
                          return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
                        })()}
                        onChange={(e) => {
                          const digits = e.target.value.replace(/[^0-9]/g, "").slice(0, 16);
                          setCard({ ...card, number: digits });
                        }}
                        required
                      />
                      <div className="text-sm text-muted-foreground mt-1">Format: Visa — 16 digits, starts with 4 (e.g. 4123 4567 8901 2345)</div>
                      </div>
                      <div>
                        <Label htmlFor="expiry">Expiry (MM/YY)</Label>
                        <Input
                        id="expiry"
                        placeholder="MM/YY"
                        inputMode="numeric"
                        maxLength={5}
                        value={card.expiry}
                        onChange={(e) => {
                          const digits = e.target.value.replace(/[^0-9]/g, "");
                          let formatted = digits;
                          if (digits.length > 2) {
                            formatted = `${digits.slice(0,2)}/${digits.slice(2,4)}`;
                          }
                          if (digits.length <= 2) {
                            formatted = digits;
                          }
                          setCard({ ...card, expiry: formatted });
                        }}
                        required
                      />
                      </div>
                      <div>
                        <Label htmlFor="cvv">CVV</Label>
                        <Input id="cvv" inputMode="numeric" pattern="\\d{3}" maxLength={3} value={card.cvv} onChange={(e) => setCard({ ...card, cvv: e.target.value.replace(/[^0-9]/g, "") })} required />
                      </div>
                    </div>
                  ) : (
                    <div>
                      <Label htmlFor="upi">UPI ID</Label>
                      <Input id="upi" placeholder="name@bank" value={upi.id} onChange={(e) => setUpi({ id: e.target.value })} required />
                    </div>
                  )}

                  <div className="flex gap-2 pt-2">
                    <Button type="button" variant="ghost" onClick={() => setStep(2)}>← Back</Button>
                    <Button type="submit" className="ml-auto" disabled={paymentMutation.isPending}>
                      {paymentMutation.isPending ? "Processing..." : `Pay ₹${totalPrice}`}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        </section>
      )}

      {step === 4 && paymentResponse && (
        <section className="py-16 flex-1">
          <div className="container mx-auto px-4">
            <Card className="max-w-2xl mx-auto text-center">
              <CardHeader>
                <CardTitle className="text-2xl">Payment Successful</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-muted-foreground">Your booking is confirmed.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-left max-w-md mx-auto mt-4">
                  <div className="font-medium">Booking Ref</div>
                  <div>{paymentResponse.bookingReference}</div>
                  <div className="font-medium">Name</div>
                  <div>{paymentResponse.customerName}</div>
                  <div className="font-medium">Amount</div>
                  <div>₹{paymentResponse.amount}</div>
                  <div className="font-medium">Method</div>
                  <div className="capitalize">{paymentResponse.method}</div>
                  {paymentResponse.cardLast4 && (
                    <>
                      <div className="font-medium">Card</div>
                      <div>•••• {paymentResponse.cardLast4}</div>
                    </>
                  )}
                  {paymentResponse.upiId && (
                    <>
                      <div className="font-medium">UPI</div>
                      <div>{paymentResponse.upiId}</div>
                    </>
                  )}
                </div>
                <div className="pt-6">
                  <Button onClick={() => setStep(1)}>Book Another Trip</Button>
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
