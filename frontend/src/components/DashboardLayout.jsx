import React, { useState } from "react";
import { Outlet, NavLink, useLocation } from "react-router-dom";
import { 
  LayoutDashboard, 
  MapPin, 
  TrendingUp, 
  CloudRain, 
  Sparkles, 
  Bell,
  Menu,
  X,
  Activity
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const navItems = [
  { path: "/", label: "Dashboard", icon: LayoutDashboard },
  { path: "/districts", label: "District Analysis", icon: MapPin },
  { path: "/forecast", label: "Forecasting", icon: TrendingUp },
  { path: "/weather", label: "Weather Correlation", icon: CloudRain },
  { path: "/ai-insights", label: "AI Insights", icon: Sparkles },
  { path: "/alerts", label: "Alerts", icon: Bell },
];

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="app-layout">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div 
          className="sidebar-overlay lg:hidden" 
          onClick={closeSidebar}
          data-testid="sidebar-overlay"
        />
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`} data-testid="sidebar">
        {/* Logo */}
        <div className="p-6 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-sky-600 rounded-lg flex items-center justify-center">
              <Activity className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-heading font-bold text-slate-900 text-lg leading-tight">
                DengueCast
              </h1>
              <p className="text-xs text-slate-500">Quezon City</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4" data-testid="main-navigation">
          <ul className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              
              return (
                <li key={item.path}>
                  <NavLink
                    to={item.path}
                    onClick={closeSidebar}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                      isActive 
                        ? 'bg-sky-50 text-sky-700 border-r-2 border-sky-600' 
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                    data-testid={`nav-${item.path.replace('/', '') || 'dashboard'}`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                    {item.path === "/alerts" && (
                      <Badge variant="destructive" className="ml-auto text-xs px-1.5 py-0.5">
                        3
                      </Badge>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100">
          <div className="bg-slate-50 rounded-lg p-4">
            <p className="text-xs text-slate-500 mb-2">Data Source</p>
            <p className="text-sm font-medium text-slate-700">
              Philippine DOH Surveillance
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Updated: {new Date().toLocaleDateString()}
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content" data-testid="main-content">
        <Outlet />
      </main>

      {/* Mobile Menu Button */}
      <Button
        className="mobile-menu-btn"
        onClick={toggleSidebar}
        data-testid="mobile-menu-btn"
      >
        {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </Button>
    </div>
  );
}
