import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import {
  Leaf,
  Target,
  Heart,
  Award,
  ArrowRight,
  Globe,
  Sprout,
  BookOpen,
  Cpu,
} from "lucide-react";

const principles = [
  {
    icon: Heart,
    title: "User-Centric Design",
    description:
      "Designed with simplicity and clarity to support users with varying technical backgrounds.",
  },
  {
    icon: Sprout,
    title: "Sustainability Awareness",
    description:
      "Encourages informed and responsible use of agricultural resources.",
  },
  {
    icon: Globe,
    title: "Accessibility",
    description:
      "Explores how technology can be made approachable for farms of all scales.",
  },
  {
    icon: Award,
    title: "Responsible AI",
    description:
      "Focuses on ethical and transparent use of AI in real-world applications.",
  },
];

const About = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2"
          >
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Leaf className="w-5 h-5 text-primary" />
            </div>
            <span className="font-semibold text-xl text-foreground">
              Krishimitra
            </span>
          </button>
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => navigate("/about")}>
              About
            </Button>
            <Button variant="ghost" onClick={() => navigate("/auth")}>
              Sign in
            </Button>
            <Button onClick={() => navigate("/register")}>
              Try Prototype
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-16 px-6">
        <div className="container mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary text-primary text-sm font-medium mb-6">
            <BookOpen className="w-4 h-4" />
            About the Project
          </div>
          <h1 className="text-5xl lg:text-6xl font-semibold text-foreground mb-6">
            Exploring AI for{" "}
            <span className="text-primary">Smarter Agriculture</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Krishimitra is a student-developed academic project that explores how
            artificial intelligence and data-driven insights can support better
            decision-making in agriculture.
          </p>
        </div>
      </section>

      {/* Project Objective */}
      <section className="py-16 px-6 bg-secondary/30">
        <div className="container mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Target className="w-6 h-6 text-primary" />
                </div>
                <h2 className="text-3xl font-semibold text-foreground">
                  Project Objective
                </h2>
              </div>
              <p className="text-lg text-muted-foreground mb-6">
                The objective of Krishimitra is to design and prototype an
                AI-powered agriculture support system that addresses real-world
                farming challenges.
              </p>
              <p className="text-muted-foreground">
                This project focuses on applying machine learning concepts,
                building a user-friendly interface, and integrating frontend,
                backend, and AI components into a single functional prototype.
              </p>
            </div>

            {/* What the project demonstrates */}
            <Card className="shadow-elevated">
              <CardContent className="p-8 space-y-4">
                <div className="flex items-center gap-3">
                  <Cpu className="w-6 h-6 text-primary" />
                  <span className="text-muted-foreground">
                    AI-based crop disease detection (prototype-level)
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Globe className="w-6 h-6 text-primary" />
                  <span className="text-muted-foreground">
                    Risk assessment using external and environmental data
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Sprout className="w-6 h-6 text-primary" />
                  <span className="text-muted-foreground">
                    Focus on sustainable and informed farming practices
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Award className="w-6 h-6 text-primary" />
                  <span className="text-muted-foreground">
                    Practical application of full-stack development concepts
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Principles */}
      <section className="py-16 px-6">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-semibold text-foreground mb-4">
              Project Principles
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              The following principles guided the design and development of this
              academic project.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {principles.map((item, i) => (
              <Card
                key={i}
                className="shadow-card hover:shadow-elevated transition-shadow"
              >
                <CardContent className="p-6 text-center">
                  <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <item.icon className="w-7 h-7 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {item.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-6">
        <div className="container mx-auto">
          <div className="gradient-hero rounded-3xl p-12 text-center text-primary-foreground">
            <h2 className="text-3xl font-semibold mb-4">
              Explore the Project
            </h2>
            <p className="text-primary-foreground/80 mb-8 max-w-xl mx-auto">
              This platform represents an academic exploration of how AI can be
              applied to agriculture-related challenges.
            </p>
            <Button
              size="xl"
              variant="secondary"
              onClick={() => navigate("/register")}
              className="bg-card text-primary hover:bg-card/90"
            >
              View Prototype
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
            <span className="font-semibold text-foreground">Krishimitra</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Academic Project • AI & Sustainable Agriculture
          </p>
        </div>
      </footer>
    </div>
  );
};

export default About;
