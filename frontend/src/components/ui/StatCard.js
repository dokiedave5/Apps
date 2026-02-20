import React from 'react';
import { cn, formatNumber, getRiskColor } from '@/lib/utils';
import { 
  Users, 
  Activity, 
  Skull, 
  HeartPulse, 
  TrendingUp, 
  TrendingDown,
  AlertTriangle,
  MapPin
} from 'lucide-react';

const iconMap = {
  cases: Users,
  active: Activity,
  deaths: Skull,
  recoveries: HeartPulse,
  barangays: MapPin
};

export function StatCard({ 
  title, 
  value, 
  icon = 'cases', 
  trend, 
  trendValue,
  type = 'default',
  className 
}) {
  const Icon = iconMap[icon] || Users;
  
  const typeClasses = {
    cases: 'stat-card-cases',
    active: 'stat-card-active',
    deaths: 'stat-card-deaths',
    recoveries: 'stat-card-recoveries',
    default: 'border-l-4 border-sky-500'
  };

  return (
    <div 
      data-testid={`stat-card-${icon}`}
      className={cn(
        'bg-slate-900/80 border border-slate-800 rounded-xl p-6 relative overflow-hidden',
        'hover:border-slate-700 transition-all duration-300',
        'group',
        typeClasses[type] || typeClasses.default,
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-slate-400 text-sm font-medium mb-1">{title}</p>
          <p className="text-3xl font-bold text-slate-100">{formatNumber(value)}</p>
          
          {trend && (
            <div className={cn(
              'flex items-center gap-1 mt-2 text-sm',
              trend === 'up' ? 'text-red-400' : 'text-emerald-400'
            )}>
              {trend === 'up' ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
              <span>{trendValue}</span>
            </div>
          )}
        </div>
        
        <div className={cn(
          'p-3 rounded-lg',
          type === 'cases' && 'bg-red-500/10 text-red-400',
          type === 'active' && 'bg-amber-500/10 text-amber-400',
          type === 'deaths' && 'bg-slate-500/10 text-slate-400',
          type === 'recoveries' && 'bg-emerald-500/10 text-emerald-400',
          type === 'default' && 'bg-sky-500/10 text-sky-400'
        )}>
          <Icon size={24} />
        </div>
      </div>
      
      {/* Decorative gradient */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-sky-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
    </div>
  );
}

export function RiskBadge({ level, className }) {
  const colors = getRiskColor(level);
  
  return (
    <span 
      data-testid="risk-badge"
      className={cn(
        'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium border',
        colors.bg,
        colors.text,
        colors.border,
        className
      )}
    >
      {level === 'critical' && <AlertTriangle size={14} />}
      {level?.charAt(0).toUpperCase() + level?.slice(1)} Risk
    </span>
  );
}

export function AlertBanner({ message, type = 'warning' }) {
  return (
    <div 
      data-testid="alert-banner"
      className={cn(
        'flex items-center gap-3 p-4 rounded-lg',
        type === 'warning' && 'alert-banner',
        type === 'info' && 'bg-sky-500/10 border-l-4 border-sky-500'
      )}
    >
      <AlertTriangle className="text-red-400 flex-shrink-0" size={20} />
      <p className="text-slate-200 text-sm">{message}</p>
    </div>
  );
}

export function LoadingSkeleton({ className }) {
  return (
    <div className={cn('skeleton rounded-lg', className)} />
  );
}

export function EmptyState({ title, description, icon: Icon = MapPin }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="p-4 rounded-full bg-slate-800 mb-4">
        <Icon size={32} className="text-slate-500" />
      </div>
      <h3 className="text-lg font-semibold text-slate-200 mb-2">{title}</h3>
      <p className="text-slate-400 text-sm max-w-sm">{description}</p>
    </div>
  );
}
