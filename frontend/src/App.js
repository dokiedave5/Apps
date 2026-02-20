import React from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import DashboardLayout from "@/components/DashboardLayout";
import Dashboard from "@/pages/Dashboard";
import DistrictAnalysis from "@/pages/DistrictAnalysis";
import Forecasting from "@/pages/Forecasting";
import WeatherCorrelation from "@/pages/WeatherCorrelation";
import AIInsights from "@/pages/AIInsights";
import Alerts from "@/pages/Alerts";

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<DashboardLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="districts" element={<DistrictAnalysis />} />
            <Route path="forecast" element={<Forecasting />} />
            <Route path="weather" element={<WeatherCorrelation />} />
            <Route path="ai-insights" element={<AIInsights />} />
            <Route path="alerts" element={<Alerts />} />
          </Route>
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" richColors />
    </div>
  );
}

export default App;
