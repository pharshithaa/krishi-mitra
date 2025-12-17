import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Leaf, Eye, EyeOff, Check } from "lucide-react";
import authPattern from "@/assets/auth-pattern.jpg";
import { useToast } from "@/hooks/use-toast";

const Register = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [farmSize, setFarmSize] = useState<string>("");
  const [selectedCrops, setSelectedCrops] = useState<string[]>([]);

  const cropOptions = [
    "Rice (Paddy)", "Wheat", "Maize (Corn)", "Barley", "Sorghum (Jowar)",
    "Millet (Bajra, Ragi)", "Oats", "Chickpea (Gram)", "Lentils (Masoor)",
    "Black Gram (Urad)", "Green Gram (Moong)", "Pigeon Pea (Tur/Arhar)",
    "Soybean", "Peas", "Groundnut (Peanut)", "Mustard / Rapeseed",
    "Sunflower", "Sesame (Til)", "Sugarcane", "Cotton", "Tomato",
    "Onion", "Potato", "Carrot", "Mango", "Banana", "Apple", "Orange / Citrus"
  ];

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (token) {
      navigate("/dashboard");
    }
  }, [navigate]);

  // Password requirements for UI feedback (backend will validate)
  const requirements = [
    { label: "At least 8 characters", met: password.length >= 8 },
    { label: "Contains a letter", met: /[A-Za-z]/.test(password) },
    { label: "Contains a number", met: /\d/.test(password) },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Only validate crop limit (prevents selecting more than 10)
    if (selectedCrops.length > 10) {
      toast({
        title: "Error",
        description: "Please select maximum 10 crops",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    const API_BASE = import.meta.env.VITE_API_BASE || "http://127.0.0.1:8000";
    const fullName = `${firstName} ${lastName}`.trim();
    
    try {
      const res = await fetch(`${API_BASE}/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({
          email,
          password,
          full_name: fullName,
          farm_size: farmSize,
          primary_crops: selectedCrops,
        }),
      });
      
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 422 && Array.isArray(data?.detail)) {
          const msg = data.detail.map((d: any) => `${d?.loc?.slice(-1)[0] || "field"}: ${d?.msg || "invalid"}`).join("; ");
          throw new Error(msg);
        }
        throw new Error(data.detail || "Signup failed");
      }
      
      toast({
        title: "Success!",
        description: "Account created successfully. You can now sign in.",
      });
      
      // Redirect to login after successful signup
      setTimeout(() => {
        navigate("/auth");
      }, 1500);
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message || "Signup failed",
        variant: "destructive",
      });
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Simple Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
          >
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Leaf className="w-5 h-5 text-primary" />
            </div>
            <span className="font-semibold text-xl text-foreground">
              Krishimitra
            </span>
          </button>
          <Button variant="ghost" onClick={() => navigate("/")}>
            Back to Home
          </Button>
        </div>
      </nav>

      {/* Left side - Pattern */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <img
          src={authPattern}
          alt="Agricultural pattern"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent" />
        <div className="relative z-10 flex flex-col justify-end p-12">
          <div className="animate-fade-in-up" style={{ animationDelay: "0.2s" }}>
            <h2 className="font-display text-4xl text-foreground mb-4">
              Start your<br />smart farming journey.
            </h2>
            <p className="text-muted-foreground text-lg max-w-md">
              Join thousands of farmers using AI to optimize yields and reduce waste.
            </p>
          </div>
        </div>
      </div>

      {/* Right side - Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-background pt-24">
        <div className="w-full max-w-md space-y-8">
          {/* Logo */}
          <div className="text-center animate-fade-in" style={{ animationDelay: "0.1s" }}>
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-6">
              <Leaf className="w-8 h-8 text-primary" />
            </div>
            <h1 className="font-display text-3xl text-foreground mb-2">Create your account</h1>
            <p className="text-muted-foreground">Get started with your free farm dashboard</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5 animate-fade-in-up" style={{ animationDelay: "0.3s" }}>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName" className="text-foreground">First name</Label>
                <Input 
                  id="firstName" 
                  placeholder="John" 
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName" className="text-foreground">Last name</Label>
                <Input 
                  id="lastName" 
                  placeholder="Smith" 
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required 
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-foreground">Email address</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="farmer@example.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required 
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="farmSize" className="text-foreground">Farm Size</Label>
              <Select value={farmSize} onValueChange={setFarmSize} required>
                <SelectTrigger id="farmSize">
                  <SelectValue placeholder="Select farm size" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="small">Small</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="large">Large</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-foreground text-sm">Primary Crops (select 1-10)</Label>
              <div className="max-h-20 overflow-y-auto border rounded-md p-2 space-y-1">
                {cropOptions.map((crop) => {
                  const checked = selectedCrops.includes(crop);
                  return (
                    <label key={crop} className="flex items-center gap-2 text-sm cursor-pointer hover:bg-accent/50 px-2 py-1 rounded">
                      <Checkbox
                        checked={checked}
                        onCheckedChange={(v) => {
                          const isChecked = Boolean(v);
                          if (isChecked) {
                            if (selectedCrops.length >= 10) {
                              toast({
                                title: "Limit reached",
                                description: "You can select maximum 10 crops",
                                variant: "destructive",
                              });
                              return;
                            }
                            setSelectedCrops((prev) => [...prev, crop]);
                          } else {
                            setSelectedCrops((prev) => prev.filter((c) => c !== crop));
                          }
                        }}
                      />
                      <span className="flex-1">{crop}</span>
                    </label>
                  );
                })}
              </div>
              {selectedCrops.length > 0 && (
                <p className="text-xs text-muted-foreground">
                  {selectedCrops.length} crop{selectedCrops.length !== 1 ? 's' : ''} selected
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-foreground">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {/* Password requirements */}
              <div className="space-y-1 pt-2">
                {requirements.map((req, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm">
                    <div className={`w-4 h-4 rounded-full flex items-center justify-center transition-colors ${req.met ? "bg-primary" : "bg-muted"}`}>
                      {req.met && <Check className="w-3 h-3 text-primary-foreground" />}
                    </div>
                    <span className={req.met ? "text-foreground" : "text-muted-foreground"}>{req.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                  Creating account...
                </div>
              ) : (
                "Create account"
              )}
            </Button>
          </form>

          {/* Terms */}
          <p className="text-center text-sm text-muted-foreground animate-fade-in" style={{ animationDelay: "0.4s" }}>
            By signing up, you agree to our{" "}
            <Link to="/terms" className="text-primary hover:underline">Terms of Service</Link>
            {" "}and{" "}
            <Link to="/privacy" className="text-primary hover:underline">Privacy Policy</Link>
          </p>

          {/* Sign in link */}
          <p className="text-center text-muted-foreground animate-fade-in" style={{ animationDelay: "0.5s" }}>
            Already have an account?{" "}
            <Link to="/auth" className="text-primary hover:underline font-medium">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
