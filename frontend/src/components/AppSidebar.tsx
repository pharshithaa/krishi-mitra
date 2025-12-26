import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  AlertTriangle,
  TestTube,
  Sprout,
  Bot,
  Settings,
  LogOut,
  Leaf,
  ChevronLeft,
  ChevronRight,
  Languages,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTranslation } from "react-i18next";
import { useState } from "react";

const navItems = [
  { icon: LayoutDashboard, label: "Risk Dashboard", href: "/dashboard?tab=risk" },
  { icon: AlertTriangle, label: "Disease Detection", href: "/dashboard?tab=disease" },
  { icon: TestTube, label: "Fertilizer", href: "/dashboard?tab=fertilizer" },
  { icon: Sprout, label: "Crop Advisory", href: "/dashboard?tab=advisory" },
  { icon: Bot, label: "AI Chat", href: "/dashboard?tab=chat" },
  { icon: Settings, label: "Settings", href: "/settings" },
];

const AppSidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const { t, i18n } = useTranslation();
  const currentLang = (i18n.language || 'en').split('-')[0];

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    navigate("/auth");
  };

  const isActive = (href: string) => {
    if (href.includes("?tab=")) {
      const tab = new URLSearchParams(location.search).get("tab");
      const hrefTab = href.split("?tab=")[1];
      return location.pathname === "/dashboard" && tab === hrefTab;
    }
    return location.pathname === href;
  };

  return (
    <aside
      className={cn(
        "sticky top-0 h-screen bg-card/95 backdrop-blur-sm border-r border-border/50 flex flex-col transition-all duration-300 shadow-sm",
        collapsed ? "w-20" : "w-64"
      )}
    >
      {/* Logo */}
      <div className="p-6 border-b border-border/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center shrink-0 shadow-sm">
            <Leaf className="w-5 h-5 text-primary" />
          </div>
          {!collapsed && (
            <span className="font-display text-xl font-semibold text-foreground">Krishimitra</span>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group",
                active
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              <item.icon className={cn(
                "w-5 h-5 shrink-0 transition-transform",
                active ? "text-primary-foreground" : "text-muted-foreground group-hover:text-foreground"
              )} />
              {!collapsed && (
                <span className={cn(
                  "font-medium text-sm",
                  active ? "text-primary-foreground" : ""
                )}>
                  {item.label}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom section */}
      <div className="p-4 space-y-2 border-t border-border/50 bg-muted/30">
        {/* Language Switcher */}
        {!collapsed ? (
          <div className="mb-2">
            <Select value={currentLang} onValueChange={(lng) => i18n.changeLanguage(lng)}>
              <SelectTrigger className="w-full h-9">
                <div className="flex items-center gap-2">
                  <Languages className="w-4 h-4" />
                  <SelectValue placeholder={t('lang.label')} />
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">{t('lang.en')}</SelectItem>
                <SelectItem value="hi">{t('lang.hi')}</SelectItem>
                <SelectItem value="mr">{t('lang.mr')}</SelectItem>
                <SelectItem value="bn">{t('lang.bn')}</SelectItem>
                <SelectItem value="te">{t('lang.te')}</SelectItem>
                <SelectItem value="ta">{t('lang.ta')}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-center"
            title={t('lang.label')}
          >
            <Languages className="w-4 h-4" />
          </Button>
        )}

        {/* Collapse toggle */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setCollapsed(!collapsed)}
          className={cn(
            "w-full transition-all duration-200 hover:bg-accent",
            collapsed ? "justify-center" : "justify-start"
          )}
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <>
              <ChevronLeft className="w-4 h-4" />
              <span className="ml-2 text-sm">Collapse</span>
            </>
          )}
        </Button>

        {/* Logout */}
        <Button
          variant="ghost"
          onClick={handleLogout}
          className={cn(
            "w-full text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all duration-200",
            collapsed ? "justify-center" : "justify-start"
          )}
        >
          <LogOut className="w-4 h-4" />
          {!collapsed && <span className="ml-2 text-sm">Sign out</span>}
        </Button>
      </div>
    </aside>
  );
};

export default AppSidebar;
