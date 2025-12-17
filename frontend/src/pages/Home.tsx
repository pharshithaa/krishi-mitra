import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Leaf, ArrowRight, Sprout, Cloud, Bot, Shield, Sparkles } from "lucide-react";
import farmHero from "@/assets/farm-hero.jpg";

const Home = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: Sprout,
      title: "Crop Management",
      description: "Track and monitor all your crops with real-time health insights.",
    },
    {
      icon: Cloud,
      title: "Weather Intelligence",
      description: "Hyperlocal forecasts tailored specifically for your farm location.",
    },
    {
      icon: Bot,
      title: "AI Recommendations",
      description: "Smart suggestions for irrigation, pest control, and harvest timing.",
    },
    {
      icon: Shield,
      title: "Risk Prevention",
      description: "Early warnings for diseases, pests, and adverse weather conditions.",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Leaf className="w-5 h-5 text-primary" />
            </div>
            <span className="font-display text-xl text-foreground">Krishimitra</span>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => navigate("/about")}>
              About Us
            </Button>
            <Button onClick={() => navigate("/auth")}>
              Get Started
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="container mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-sage-light text-primary text-sm font-medium">
                <Sparkles className="w-4 h-4" />
                AI-Powered Farming
              </div>
              <h1 className="font-display text-5xl lg:text-6xl text-foreground leading-tight">
                Grow smarter with{" "}
                <span className="text-primary">intelligent</span> farming
              </h1>
              <p className="text-xl text-muted-foreground max-w-lg">
                Krishimitra helps farmers make data-driven decisions with AI-powered insights, 
                weather intelligence, and real-time crop monitoring.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button size="xl" onClick={() => navigate("/auth")}>
                  Start Free Trial
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
                <Button size="xl" variant="outline" onClick={() => navigate("/about")}>
                  Learn More
                </Button>
              </div>
            </div>
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-terracotta/20 rounded-3xl blur-3xl" />
              <img
                src={farmHero}
                alt="Beautiful farm landscape"
                className="relative rounded-3xl shadow-elevated w-full aspect-[4/3] object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-6 bg-secondary/30">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl text-foreground mb-4">
              Everything you need to grow
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Powerful tools designed by farmers, for farmers. Simple enough to use, 
              smart enough to make a difference.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, i) => (
              <div
                key={i}
                className="p-6 rounded-2xl bg-card shadow-card hover:shadow-elevated transition-shadow duration-300"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-display text-lg text-foreground mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="container mx-auto">
          <div className="gradient-hero rounded-3xl p-12 text-center text-primary-foreground">
            <h2 className="font-display text-4xl mb-4">Ready to transform your farm?</h2>
            <p className="text-lg text-primary-foreground/80 mb-8 max-w-xl mx-auto">
              Join thousands of farmers who are already using Krishimitra to increase yields 
              and reduce waste.
            </p>
            <Button
              size="xl"
              variant="secondary"
              onClick={() => navigate("/auth")}
              className="bg-card text-primary hover:bg-card/90"
            >
              Get Started Free
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-border">
        <div className="container mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Leaf className="w-5 h-5 text-primary" />
            <span className="font-display text-foreground">Krishimitra</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © 2024 Krishimitra. Nurturing farms with intelligence.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Home;
