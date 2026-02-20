import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2 } from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export function AuthCallback() {
  const navigate = useNavigate();
  const location = useLocation();
  const { setUserFromCallback } = useAuth();
  const hasProcessed = useRef(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Prevent double processing in StrictMode
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    const processAuth = async () => {
      try {
        // Extract session_id from URL hash
        const hash = location.hash;
        const sessionId = new URLSearchParams(hash.replace('#', '?')).get('session_id');

        if (!sessionId) {
          throw new Error('No session ID found');
        }

        // Exchange session_id for session token
        const response = await fetch(
          `${API_URL}/api/auth/session?session_id=${sessionId}`,
          { credentials: 'include' }
        );

        if (!response.ok) {
          throw new Error('Authentication failed');
        }

        const data = await response.json();
        setUserFromCallback(data.user);
        
        // Navigate to dashboard with user data
        navigate('/', { replace: true, state: { user: data.user } });
      } catch (err) {
        console.error('Auth callback error:', err);
        setError(err.message);
        setTimeout(() => navigate('/'), 3000);
      }
    };

    processAuth();
  }, [location, navigate, setUserFromCallback]);

  if (error) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400 mb-2">Authentication failed</p>
          <p className="text-slate-400 text-sm">{error}</p>
          <p className="text-slate-500 text-sm mt-4">Redirecting...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="w-8 h-8 text-sky-400 animate-spin mx-auto mb-4" />
        <p className="text-slate-400">Completing sign in...</p>
      </div>
    </div>
  );
}

export function ProtectedRoute({ children }) {
  const { user, loading, checkAuth } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Skip if user data was passed from AuthCallback
    if (location.state?.user) return;

    if (!loading && !user) {
      navigate('/', { replace: true });
    }
  }, [user, loading, navigate, location.state]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-sky-400 animate-spin" />
      </div>
    );
  }

  if (!user && !location.state?.user) {
    return null;
  }

  return children;
}
