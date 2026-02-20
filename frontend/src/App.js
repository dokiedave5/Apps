import React, { useState } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { Navbar, Footer } from "@/components/layout/Navbar";
import { AuthCallback, ProtectedRoute } from "@/components/auth/AuthCallback";
import { Dashboard } from "@/pages/Dashboard";
import { MapPage } from "@/pages/MapPage";
import { ForecastPage } from "@/pages/ForecastPage";
import { TrendsPage } from "@/pages/TrendsPage";
import { AdminPage } from "@/pages/AdminPage";

function AppRouter() {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  // Check URL fragment for session_id (Emergent Auth callback)
  // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
  if (location.hash?.includes('session_id=')) {
    return <AuthCallback />;
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar onMenuToggle={() => setMenuOpen(!menuOpen)} isMenuOpen={menuOpen} />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/forecast" element={<ForecastPage />} />
          <Route path="/trends" element={<TrendsPage />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute>
                <AdminPage />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <div className="App">
      <AuthProvider>
        <BrowserRouter>
          <AppRouter />
        </BrowserRouter>
      </AuthProvider>
    </div>
  );
}

export default App;
