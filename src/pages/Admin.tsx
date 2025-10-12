import { useMemo, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  fetchRoutes,
  fetchBoats,
  createRouteApi,
  updateRoutePriceApi,
  deleteRouteApi,
  createBoatApi,
  updateBoatApi,
  deleteBoatApi,
  type CreateRoutePayload,
  type CreateBoatPayload,
  type Boat,
  type Route,
} from "@/lib/api";

const defaultRoute: CreateRoutePayload = {
  name: "",
  departure: "",
  arrival: "",
  distanceKm: 1,
  durationMinutes: 10,
  basePrice: 10,
  frequency: "Daily",
  description: "",
  imageKey: "ferry-1",
};

const defaultBoat: CreateBoatPayload = {
  name: "",
  type: "Passenger",
  capacity: 50,
  amenities: [],
  status: "operational",
};

import { useMemo, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const Admin = () => {
  const navigate = useNavigate();
  useEffect(() => {
    const sessionRaw = localStorage.getItem("atlas_session");
    const s = sessionRaw ? JSON.parse(sessionRaw) : null;
    if (!s || !s.isAdmin) {
      // not authorized
      navigate("/auth");
    }
  }, [navigate]);

  const qc = useQueryClient();
  const routesQ = useQuery({ queryKey: ["routes"], queryFn: fetchRoutes });
  const boatsQ = useQuery({ queryKey: ["boats"], queryFn: fetchBoats });

  const [routeForm, setRouteForm] = useState<CreateRoutePayload>({ ...defaultRoute });
  const [boatForm, setBoatForm] = useState<CreateBoatPayload>({ ...defaultBoat });
  const [priceEdits, setPriceEdits] = useState<Record<string, string>>({});
  const [boatEdits, setBoatEdits] = useState<Record<string, Partial<Boat>>>({});

  const createRoute = useMutation({
    mutationFn: createRouteApi,
    onSuccess: () => {
      toast.success("Route created");
      setRouteForm({ ...defaultRoute });
      qc.invalidateQueries({ queryKey: ["routes"] });
    },
    onError: (e: any) => toast.error(e?.message ?? "Failed to create route"),
  });

  const updateRoutePrice = useMutation({
    mutationFn: ({ id, price }: { id: string; price: number }) => updateRoutePriceApi(id, price),
    onSuccess: () => {
      toast.success("Price updated");
      qc.invalidateQueries({ queryKey: ["routes"] });
    },
    onError: (e: any) => toast.error(e?.message ?? "Failed to update price"),
  });

  const deleteRoute = useMutation({
    mutationFn: deleteRouteApi,
    onSuccess: () => {
      toast.success("Route deleted");
      qc.invalidateQueries({ queryKey: ["routes"] });
    },
    onError: (e: any) => toast.error(e?.message ?? "Failed to delete route"),
  });

  const createBoat = useMutation({
    mutationFn: createBoatApi,
    onSuccess: () => {
      toast.success("Boat created");
      setBoatForm({ ...defaultBoat });
      qc.invalidateQueries({ queryKey: ["boats"] });
    },
    onError: (e: any) => toast.error(e?.message ?? "Failed to create boat"),
  });

  const updateBoat = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Boat> }) => updateBoatApi(id, data),
    onSuccess: () => {
      toast.success("Boat updated");
      qc.invalidateQueries({ queryKey: ["boats"] });
    },
    onError: (e: any) => toast.error(e?.message ?? "Failed to update boat"),
  });

  const deleteBoat = useMutation({
    mutationFn: deleteBoatApi,
    onSuccess: () => {
      toast.success("Boat deleted");
      qc.invalidateQueries({ queryKey: ["boats"] });
    },
    onError: (e: any) => toast.error(e?.message ?? "Failed to delete boat"),
  });

  const routeLocations = useMemo(() => {
    const all = new Set<string>();
    (routesQ.data ?? []).forEach((r) => { all.add(r.departure); all.add(r.arrival); });
    return Array.from(all).sort();
  }, [routesQ.data]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <section className="bg-gradient-to-r from-primary to-secondary text-white py-12">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold">Admin Management</h1>
          <p className="text-white/90">Manage routes and boats</p>
        </div>
      </section>

      <section className="py-12 flex-1">
        <div className="container mx-auto px-4">
          <Tabs defaultValue="routes">
            <TabsList>
              <TabsTrigger value="routes">Routes</TabsTrigger>
              <TabsTrigger value="boats">Boats</TabsTrigger>
            </TabsList>

            <TabsContent value="routes" className="mt-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2">
                  <CardHeader>
                    <CardTitle>All Routes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {routesQ.isLoading ? (
                      <div className="text-muted-foreground">Loading routes...</div>
                    ) : routesQ.data && routesQ.data.length > 0 ? (
                      <div className="space-y-4">
                        {routesQ.data.map((r) => (
                          <div key={r.id} className="p-4 border border-border rounded-md">
                            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                              <div>
                                <div className="font-semibold">{r.name}</div>
                                <div className="text-sm text-muted-foreground">{r.departure} → {r.arrival}</div>
                              </div>
                              <div className="flex items-center gap-2">
                                <Input
                                  className="max-w-[120px]"
                                  value={priceEdits[r.id] ?? String(r.basePrice)}
                                  onChange={(e) => setPriceEdits((s) => ({ ...s, [r.id]: e.target.value }))}
                                />
                                <Button
                                  size="sm"
                                  onClick={() => updateRoutePrice.mutate({ id: r.id, price: Number(priceEdits[r.id] ?? r.basePrice) })}
                                  disabled={updateRoutePrice.isPending}
                                >
                                  Update Price
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => deleteRoute.mutate(r.id)}
                                  disabled={deleteRoute.isPending}
                                >
                                  Delete
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-muted-foreground">No routes found</div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Create Route</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <Label>Name</Label>
                      <Input value={routeForm.name} onChange={(e) => setRouteForm({ ...routeForm, name: e.target.value })} />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label>Departure</Label>
                        <Input list="locs" value={routeForm.departure} onChange={(e) => setRouteForm({ ...routeForm, departure: e.target.value })} />
                      </div>
                      <div>
                        <Label>Arrival</Label>
                        <Input list="locs" value={routeForm.arrival} onChange={(e) => setRouteForm({ ...routeForm, arrival: e.target.value })} />
                      </div>
                    </div>
                    <datalist id="locs">
                      {routeLocations.map((l) => (
                        <option key={l} value={l} />
                      ))}
                    </datalist>
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <Label>Distance (km)</Label>
                        <Input type="number" value={routeForm.distanceKm} onChange={(e) => setRouteForm({ ...routeForm, distanceKm: Number(e.target.value) })} />
                      </div>
                      <div>
                        <Label>Duration (min)</Label>
                        <Input type="number" value={routeForm.durationMinutes} onChange={(e) => setRouteForm({ ...routeForm, durationMinutes: Number(e.target.value) })} />
                      </div>
                      <div>
                        <Label>Base Price</Label>
                        <Input type="number" value={routeForm.basePrice} onChange={(e) => setRouteForm({ ...routeForm, basePrice: Number(e.target.value) })} />
                      </div>
                    </div>
                    <div>
                      <Label>Frequency</Label>
                      <Input value={routeForm.frequency} onChange={(e) => setRouteForm({ ...routeForm, frequency: e.target.value })} />
                    </div>
                    <div>
                      <Label>Image Key</Label>
                      <select className="w-full border border-input rounded-md px-3 py-2 bg-background" value={routeForm.imageKey} onChange={(e) => setRouteForm({ ...routeForm, imageKey: e.target.value })}>
                        <option value="ferry-1">ferry-1</option>
                        <option value="ferry-2">ferry-2</option>
                        <option value="ferry-3">ferry-3</option>
                      </select>
                    </div>
                    <div>
                      <Label>Description</Label>
                      <Textarea value={routeForm.description} onChange={(e) => setRouteForm({ ...routeForm, description: e.target.value })} />
                    </div>
                    <Button onClick={() => createRoute.mutate(routeForm)} disabled={createRoute.isPending}>Create</Button>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="boats" className="mt-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2">
                  <CardHeader>
                    <CardTitle>All Boats</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {boatsQ.isLoading ? (
                      <div className="text-muted-foreground">Loading boats...</div>
                    ) : boatsQ.data && boatsQ.data.length > 0 ? (
                      <div className="space-y-4">
                        {boatsQ.data.map((b) => (
                          <div key={b.id} className="p-4 border border-border rounded-md">
                            <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-center">
                              <div className="md:col-span-2 font-semibold">{b.name}</div>
                              <div>
                                <Label className="text-xs">Capacity</Label>
                                <Input value={(boatEdits[b.id]?.capacity ?? b.capacity) as number} onChange={(e) => setBoatEdits((s) => ({ ...s, [b.id]: { ...s[b.id], capacity: Number(e.target.value) } }))} />
                              </div>
                              <div>
                                <Label className="text-xs">Status</Label>
                                <select
                                  className="w-full border border-input rounded-md px-3 py-2 bg-background"
                                  value={(boatEdits[b.id]?.status ?? b.status) as string}
                                  onChange={(e) => setBoatEdits((s) => ({ ...s, [b.id]: { ...s[b.id], status: e.target.value as Boat["status"] } }))}
                                >
                                  <option value="operational">operational</option>
                                  <option value="maintenance">maintenance</option>
                                  <option value="out_of_service">out_of_service</option>
                                </select>
                              </div>
                              <div className="flex gap-2">
                                <Button size="sm" onClick={() => updateBoat.mutate({ id: b.id, data: boatEdits[b.id] ?? {} })} disabled={updateBoat.isPending}>Save</Button>
                                <Button size="sm" variant="destructive" onClick={() => deleteBoat.mutate(b.id)} disabled={deleteBoat.isPending}>Delete</Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-muted-foreground">No boats found</div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Create Boat</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <Label>Name</Label>
                      <Input value={boatForm.name} onChange={(e) => setBoatForm({ ...boatForm, name: e.target.value })} />
                    </div>
                    <div>
                      <Label>Type</Label>
                      <Input value={boatForm.type} onChange={(e) => setBoatForm({ ...boatForm, type: e.target.value })} />
                    </div>
                    <div>
                      <Label>Capacity</Label>
                      <Input type="number" value={boatForm.capacity} onChange={(e) => setBoatForm({ ...boatForm, capacity: Number(e.target.value) })} />
                    </div>
                    <div>
                      <Label>Amenities (comma separated)</Label>
                      <Input value={(boatForm.amenities ?? []).join(", ")} onChange={(e) => setBoatForm({ ...boatForm, amenities: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })} />
                    </div>
                    <div>
                      <Label>Status</Label>
                      <select className="w-full border border-input rounded-md px-3 py-2 bg-background" value={boatForm.status} onChange={(e) => setBoatForm({ ...boatForm, status: e.target.value as Boat["status"] })}>
                        <option value="operational">operational</option>
                        <option value="maintenance">maintenance</option>
                        <option value="out_of_service">out_of_service</option>
                      </select>
                    </div>
                    <Button onClick={() => createBoat.mutate(boatForm)} disabled={createBoat.isPending}>Create</Button>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Admin;
