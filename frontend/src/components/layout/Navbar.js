import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { 
  LayoutDashboard, 
  Map, 
  TrendingUp, 
  BarChart3, 
  Settings,
  LogOut,
  Menu,
  X
} from 'lucide-react';

export function Navbar({ onMenuToggle, isMenuOpen }) {
  const { user, login, logout, isAuthenticated } = useAuth();
  const location = useLocation();

  const navLinks = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/map', label: 'Map', icon: Map },
    { path: '/forecast', label: 'Forecast', icon: TrendingUp },
    { path: '/trends', label: 'Trends', icon: BarChart3 },
  ];

  return (
    <nav 
      data-testid="navbar"
      className="fixed top-0 left-0 right-0 z-50 bg-slate-950/90 backdrop-blur-md border-b border-slate-800"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2" data-testid="logo">
            <div className="w-8 h-8 rounded-lg bg-sky-500 flex items-center justify-center">
              <span className="text-slate-950 font-bold text-lg">D</span>
            </div>
            <span className="text-slate-100 font-bold text-xl">
              DengueWatch<span className="text-sky-400">QC</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.path;
              
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  data-testid={`nav-${link.label.toLowerCase()}`}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2 rounded-lg transition-all',
                    'text-sm font-medium',
                    isActive 
                      ? 'bg-sky-500/10 text-sky-400' 
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                  )}
                >
                  <Icon size={18} />
                  {link.label}
                </Link>
              );
            })}
          </div>

          {/* Auth Section */}
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <div className="hidden md:flex items-center gap-3">
                <Link 
                  to="/admin"
                  data-testid="admin-link"
                  className="text-sm text-slate-400 hover:text-slate-200 transition-colors"
                >
                  Admin
                </Link>
                <div className="flex items-center gap-2">
                  {user?.picture && (
                    <img 
                      src={user.picture} 
                      alt={user.name}
                      className="w-8 h-8 rounded-full border border-slate-700"
                    />
                  )}
                  <span className="text-slate-200 text-sm hidden lg:block">
                    {user?.name}
                  </span>
                </div>
                <button
                  onClick={logout}
                  data-testid="logout-btn"
                  className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-all"
                >
                  <LogOut size={18} />
                </button>
              </div>
            ) : (
              <button
                onClick={login}
                data-testid="login-btn"
                className="hidden md:flex items-center gap-2 px-4 py-2 bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold rounded-lg transition-all"
              >
                Sign In
              </button>
            )}

            {/* Mobile menu button */}
            <button
              onClick={onMenuToggle}
              data-testid="mobile-menu-btn"
              className="md:hidden p-2 text-slate-400 hover:text-slate-200"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-slate-950 border-t border-slate-800 p-4">
          <div className="space-y-2">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.path;
              
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={onMenuToggle}
                  className={cn(
                    'flex items-center gap-3 px-4 py-3 rounded-lg transition-all',
                    isActive 
                      ? 'bg-sky-500/10 text-sky-400' 
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                  )}
                >
                  <Icon size={20} />
                  {link.label}
                </Link>
              );
            })}
            
            <div className="border-t border-slate-800 pt-4 mt-4">
              {isAuthenticated ? (
                <>
                  <Link 
                    to="/admin"
                    onClick={onMenuToggle}
                    className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-slate-200"
                  >
                    <Settings size={20} />
                    Admin Dashboard
                  </Link>
                  <button
                    onClick={() => { logout(); onMenuToggle(); }}
                    className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-slate-200 w-full"
                  >
                    <LogOut size={20} />
                    Sign Out
                  </button>
                </>
              ) : (
                <button
                  onClick={() => { login(); onMenuToggle(); }}
                  className="w-full px-4 py-3 bg-sky-500 text-slate-950 font-semibold rounded-lg"
                >
                  Sign In with Google
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}

export function Footer() {
  return (
    <footer 
      data-testid="footer"
      className="bg-slate-950 border-t border-slate-800 py-8 mt-auto"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-sky-500 flex items-center justify-center">
              <span className="text-slate-950 font-bold text-sm">D</span>
            </div>
            <span className="text-slate-400 text-sm">
              DengueWatch QC © {new Date().getFullYear()}
            </span>
          </div>
          
          <p className="text-slate-500 text-sm text-center">
            Protecting Quezon City through data-driven dengue surveillance
          </p>
          
          <div className="flex items-center gap-4">
            <a href="#" className="text-slate-400 hover:text-slate-200 text-sm transition-colors">
              Privacy
            </a>
            <a href="#" className="text-slate-400 hover:text-slate-200 text-sm transition-colors">
              Terms
            </a>
            <a href="#" className="text-slate-400 hover:text-slate-200 text-sm transition-colors">
              Contact
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
