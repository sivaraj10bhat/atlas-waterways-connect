import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Anchor } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";

type User = {
  name: string;
  email: string;
  phone?: string;
  password: string;
};

const USERS_KEY = "atlas_users";
const SESSION_KEY = "atlas_session";

const loadUsers = (): User[] => {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as User[];
  } catch (e) {
    return [];
  }
};

const saveUsers = (users: User[]) => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

const setSession = (user: User | null) => {
  if (!user) {
    localStorage.removeItem(SESSION_KEY);
  } else {
    const { password, ...safe } = user as any;
    localStorage.setItem(SESSION_KEY, JSON.stringify(safe));
  }
};

const Auth = () => {
  const navigate = useNavigate();

  const [loginData, setLoginData] = useState({ email: "", password: "" });
  const [isAdminLogin, setIsAdminLogin] = useState(false);
  const [adminCreds, setAdminCreds] = useState({ adminNo: "", pin: "" });
  const [signupData, setSignupData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  useEffect(() => {
    // If already logged in, redirect appropriately
    const sessionRaw = localStorage.getItem(SESSION_KEY);
    if (sessionRaw) {
      const s = JSON.parse(sessionRaw);
      if (s.isAdmin) navigate("/admin");
      else navigate("/dashboard");
    }
  }, [navigate]);

  // Admin helpers
  const ADMINS_KEY = "atlas_admins";
  const loadAdmins = () => {
    try {
      const raw = localStorage.getItem(ADMINS_KEY);
      if (!raw) return [];
      return JSON.parse(raw);
    } catch (e) {
      return [];
    }
  };
  const saveAdmins = (admins: any[]) => localStorage.setItem(ADMINS_KEY, JSON.stringify(admins));

  const [admins, setAdmins] = useState<any[]>(() => loadAdmins());
  const [showAdminList, setShowAdminList] = useState(false);

  // seed 10 admins if not present
  useEffect(() => {
    const existing = loadAdmins();
    if (!existing || existing.length < 10) {
      const seeded = Array.from({ length: 10 }).map((_, i) => ({
        adminNo: `admin${i + 1}`,
        pin: `${1000 + i + 1}`,
        name: `Administrator ${i + 1}`,
      }));
      saveAdmins(seeded);
      setAdmins(seeded);
    } else {
      setAdmins(existing);
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (isAdminLogin) {
      const admins = loadAdmins();
      const found = admins.find((a: any) => a.adminNo === adminCreds.adminNo && a.pin === adminCreds.pin);
      if (!found) {
        toast.error("Invalid admin credentials");
        return;
      }
      const session = { name: found.name, email: "admin@local", isAdmin: true, adminNo: found.adminNo };
      setSession(session as any);
      toast.success("Signed in as admin");
      navigate("/admin");
      return;
    }

    const users = loadUsers();
    const found = users.find((u) => u.email.toLowerCase() === loginData.email.toLowerCase());
    if (!found) {
      toast.error("No account found for this email");
      return;
    }
    if (found.password !== loginData.password) {
      toast.error("Invalid credentials");
      return;
    }
    setSession(found);
    toast.success("Signed in successfully");
    navigate("/dashboard");
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    if (signupData.password !== signupData.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    if (!signupData.name || !signupData.email || !signupData.password) {
      toast.error("Please fill name, email and password");
      return;
    }
    const users = loadUsers();
    const exists = users.some((u) => u.email.toLowerCase() === signupData.email.toLowerCase());
    if (exists) {
      toast.error("An account with this email already exists");
      return;
    }

    const newUser: User = {
      name: signupData.name.trim(),
      email: signupData.email.trim().toLowerCase(),
      phone: signupData.phone.trim(),
      password: signupData.password,
    };

    users.push(newUser);
    saveUsers(users);
    setSession(newUser);
    toast.success("Account created and signed in");
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10 px-4">
      <Link to="/" className="flex items-center space-x-2 mb-8">
        <Anchor className="h-10 w-10 text-primary" />
        <span className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
          Atlas Waterways
        </span>
      </Link>

      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Welcome</CardTitle>
          <CardDescription>Sign in to book your ferry tickets</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Sign In</TabsTrigger>
              <TabsTrigger value="signup">Sign Up</TabsTrigger>
            </TabsList>

            <TabsContent value="login" className="space-y-4 mt-6">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="flex items-center gap-2">
                  <input id="admin-toggle" type="checkbox" checked={isAdminLogin} onChange={(e) => setIsAdminLogin(e.target.checked)} />
                  <Label htmlFor="admin-toggle">Admin login</Label>
                </div>

                {isAdminLogin ? (
                  <>
                    <div>
                      <Label htmlFor="admin-no">Admin Number</Label>
                      <Input id="admin-no" value={adminCreds.adminNo} onChange={(e) => setAdminCreds({ ...adminCreds, adminNo: e.target.value })} required />
                    </div>
                    <div>
                      <Label htmlFor="admin-pin">PIN</Label>
                      <Input id="admin-pin" type="password" value={adminCreds.pin} onChange={(e) => setAdminCreds({ ...adminCreds, pin: e.target.value })} required />
                    </div>
                    <div className="space-y-3">
                    <Button type="submit" className="w-full" size="lg">Sign In as Admin</Button>
                    <Button type="button" variant="ghost" className="w-full" onClick={() => setShowAdminList((s) => !s)}>
                      {showAdminList ? "Hide" : "Show"} Admin Credentials (10)
                    </Button>
                    {showAdminList && admins && admins.length > 0 && (
                      <div className="overflow-x-auto max-h-48 overflow-y-auto border border-border rounded-md p-2 bg-background">
                        <table className="w-full text-sm">
                          <thead>
                            <tr>
                              <th className="text-left px-2 py-1">Admin No</th>
                              <th className="text-left px-2 py-1">PIN</th>
                              <th className="text-left px-2 py-1">Name</th>
                            </tr>
                          </thead>
                          <tbody>
                            {admins.map((a: any) => (
                              <tr key={a.adminNo} className="odd:bg-muted/10">
                                <td className="px-2 py-1">{a.adminNo}</td>
                                <td className="px-2 py-1 font-mono">{a.pin}</td>
                                <td className="px-2 py-1">{a.name}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                  </>
                ) : (
                  <>
                    <div>
                      <Label htmlFor="login-email">Email</Label>
                      <Input
                        id="login-email"
                        type="email"
                        required
                        value={loginData.email}
                        onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                        placeholder="your@email.com"
                        className="mt-1.5"
                      />
                    </div>
                    <div>
                      <Label htmlFor="login-password">Password</Label>
                      <Input
                        id="login-password"
                        type="password"
                        required
                        value={loginData.password}
                        onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                        placeholder="••••••••"
                        className="mt-1.5"
                      />
                    </div>
                    <Button type="button" variant="link" className="px-0 text-sm">Forgot password?</Button>
                    <Button type="submit" className="w-full" size="lg">Sign In</Button>
                  </>
                )}
              </form>
            </TabsContent>

            <TabsContent value="signup" className="space-y-4 mt-6">
              <form onSubmit={handleSignup} className="space-y-4">
                <div>
                  <Label htmlFor="signup-name">Full Name</Label>
                  <Input
                    id="signup-name"
                    required
                    value={signupData.name}
                    onChange={(e) => setSignupData({ ...signupData, name: e.target.value })}
                    placeholder="John Doe"
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="signup-email">Email</Label>
                  <Input
                    id="signup-email"
                    type="email"
                    required
                    value={signupData.email}
                    onChange={(e) => setSignupData({ ...signupData, email: e.target.value })}
                    placeholder="your@email.com"
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="signup-phone">Phone Number</Label>
                  <Input
                    id="signup-phone"
                    type="tel"
                    required
                    value={signupData.phone}
                    onChange={(e) => setSignupData({ ...signupData, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="signup-password">Password</Label>
                  <Input
                    id="signup-password"
                    type="password"
                    required
                    value={signupData.password}
                    onChange={(e) => setSignupData({ ...signupData, password: e.target.value })}
                    placeholder="••••••••"
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="signup-confirm">Confirm Password</Label>
                  <Input
                    id="signup-confirm"
                    type="password"
                    required
                    value={signupData.confirmPassword}
                    onChange={(e) => setSignupData({ ...signupData, confirmPassword: e.target.value })}
                    placeholder="••••••••"
                    className="mt-1.5"
                  />
                </div>
                <Button type="submit" className="w-full" size="lg">
                  Create Account
                </Button>
              </form>
            </TabsContent>
          </Tabs>

          <div className="mt-6 text-center text-sm text-muted-foreground">
            <Link to="/" className="hover:text-primary transition-colors">
              ← Back to Home
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Auth;
