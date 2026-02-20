import React from 'react';
import { cn, getWeatherIcon } from '@/lib/utils';
import { Droplets, Wind, Thermometer, CloudRain } from 'lucide-react';

export function WeatherWidget({ data, className }) {
  if (!data) return null;
  
  return (
    <div 
      data-testid="weather-widget"
      className={cn(
        'bg-slate-900/80 border border-slate-800 rounded-xl p-6',
        'relative overflow-hidden',
        className
      )}
    >
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/5 rounded-full blur-3xl" />
      
      <div className="relative">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-slate-400 text-sm">Current Weather</p>
            <p className="text-slate-200 font-medium">{data.location}</p>
          </div>
          <img 
            src={getWeatherIcon(data.icon)} 
            alt={data.description}
            className="w-16 h-16 weather-icon"
          />
        </div>
        
        <div className="flex items-end gap-2 mb-4">
          <span className="text-5xl font-bold text-slate-100">
            {Math.round(data.temperature)}°
          </span>
          <span className="text-slate-400 text-lg mb-2">C</span>
        </div>
        
        <p className="text-slate-300 mb-4 capitalize">{data.description}</p>
        
        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-center gap-2 text-sm">
            <Droplets size={16} className="text-sky-400" />
            <span className="text-slate-400">Humidity:</span>
            <span className="text-slate-200">{data.humidity}%</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Wind size={16} className="text-sky-400" />
            <span className="text-slate-400">Wind:</span>
            <span className="text-slate-200">{Math.round(data.wind_speed)} km/h</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Thermometer size={16} className="text-sky-400" />
            <span className="text-slate-400">Feels like:</span>
            <span className="text-slate-200">{Math.round(data.feels_like)}°</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <CloudRain size={16} className="text-sky-400" />
            <span className="text-slate-400">Rain:</span>
            <span className="text-slate-200">{data.rainfall?.toFixed(1) || 0} mm</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function WeatherForecastCard({ forecast, className }) {
  return (
    <div 
      data-testid="weather-forecast-card"
      className={cn(
        'bg-slate-900/50 border border-slate-800 rounded-lg p-4',
        'hover:border-slate-700 transition-all text-center',
        className
      )}
    >
      <p className="text-slate-400 text-sm mb-2">{forecast.day_name?.slice(0, 3)}</p>
      <img 
        src={getWeatherIcon(forecast.icon)} 
        alt={forecast.description}
        className="w-10 h-10 mx-auto mb-2"
      />
      <p className="text-slate-200 font-semibold">{Math.round(forecast.temperature)}°</p>
      <p className="text-slate-500 text-xs mt-1">{forecast.humidity}%</p>
    </div>
  );
}
