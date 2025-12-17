import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import RiskDashboard from "@/components/RiskDashboard";
import DiseaseDetection from "@/components/DiseaseDetection";
import FertilizerRecommendation from "@/components/FertilizerRecommendation";
import CropRecommendation from "@/components/CropRecommendation";
import Chatbot from "@/components/Chatbot";
import { useTranslation } from "react-i18next";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import farmHero from "@/assets/farm-hero.jpg";

const Dashboard = () => {
  const [location, setLocation] = useState("Bangalore, Karnataka");
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const API_BASE = import.meta.env.VITE_API_BASE || "http://127.0.0.1:8000";
  const [checking, setChecking] = useState(true);
  const [userName, setUserName] = useState<string>("");
  const [locationLoading, setLocationLoading] = useState(false);
  
  // Get active tab from URL, default to "risk"
  const activeTab = searchParams.get("tab") || "risk";

  // Function to get user's current location
  const getCurrentLocation = async () => {
    if (!navigator.geolocation) {
      console.log("Geolocation is not supported by this browser.");
      return;
    }

    setLocationLoading(true);
    
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const res = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
          );
          const data = await res.json();
          
          const detectedLocation = data.city && data.principalSubdivision 
            ? `${data.city}, ${data.principalSubdivision}`
            : data.city || "Bangalore, Karnataka";
          
          setLocation(detectedLocation);
          console.log("Detected location:", detectedLocation);
        } catch (error) {
          console.error("Error getting location details:", error);
        } finally {
          setLocationLoading(false);
        }
      },
      (error) => {
        console.error("Error getting location:", error);
        setLocationLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000
      }
    );
  };

  useEffect(() => {
    getCurrentLocation();
  }, []);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("access_token");
      if (!token) {
        navigate("/auth");
        return;
      }
      try {
        const res = await fetch(`${API_BASE}/auth/user/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.status === 401 || res.status === 403) {
          localStorage.removeItem("access_token");
          navigate("/auth");
        } else if (res.ok) {
          const userData = await res.json();
          if (userData?.full_name) {
            setUserName(userData.full_name);
          }
        }
      } catch {
        navigate("/auth");
      } finally {
        setChecking(false);
      }
    };
    checkAuth();
  }, [navigate, API_BASE]);

  const handleTabChange = (value: string) => {
    setSearchParams({ tab: value });
  };

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative h-64 overflow-hidden">
        <img
          src={farmHero}
          alt="Farm landscape"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-foreground/60 to-foreground/20" />
        <div className="relative h-full flex items-center justify-between px-8">
          <div className="animate-fade-in">
            <p className="text-primary-foreground/80 text-sm">Good morning,</p>
            <h1 className="font-display text-4xl text-primary-foreground mt-1">
              {userName ? `${userName.split(' ')[0]}'s Farm` : "Your Farm"}
            </h1>
            <p className="text-primary-foreground/70 mt-2">Everything looks healthy today</p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="secondary" size="icon" className="rounded-full bg-card/20 backdrop-blur-sm border-0 hover:bg-card/30">
              <Bell className="w-5 h-5 text-primary-foreground" />
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-8 -mt-8">
        {/* Existing Tabs Section */}
        <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
          <TabsList className="grid grid-cols-2 md:grid-cols-5 mb-8">
            <TabsTrigger value="risk" className="text-sm md:text-base">
              {t('tabs.risk')}
            </TabsTrigger>
            <TabsTrigger value="disease" className="text-sm md:text-base">
              {t('tabs.disease')}
            </TabsTrigger>
            <TabsTrigger value="fertilizer" className="text-sm md:text-base">
              {t('tabs.fertilizer')}
            </TabsTrigger>
            <TabsTrigger value="advisory" className="text-sm md:text-base">
              {t('tabs.advisory')}
            </TabsTrigger>
            <TabsTrigger value="chat" className="text-sm md:text-base">
              {t('tabs.chat')}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="risk">
            <RiskDashboard location={location} />
          </TabsContent>
          
          <TabsContent value="disease">
            <DiseaseDetection />
          </TabsContent>
          
          <TabsContent value="fertilizer">
            <FertilizerRecommendation />
          </TabsContent>
          
          <TabsContent value="advisory">
            <CropRecommendation />
          </TabsContent>
          
          <TabsContent value="chat">
            <Chatbot lang={(i18n.language || 'en').split('-')[0]} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Dashboard;
