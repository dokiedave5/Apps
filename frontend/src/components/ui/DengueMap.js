import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { cn, getRiskColor, formatNumber } from '@/lib/utils';

// QC Center coordinates
const QC_CENTER = [14.6760, 121.0437];
const QC_ZOOM = 12;

function MapController({ center, zoom }) {
  const map = useMap();
  
  useEffect(() => {
    if (center) {
      map.setView(center, zoom || QC_ZOOM);
    }
  }, [map, center, zoom]);
  
  return null;
}

export function DengueMap({ 
  markers = [], 
  onMarkerClick, 
  selectedDistrict,
  className 
}) {
  const [mapCenter, setMapCenter] = useState(QC_CENTER);
  
  const getMarkerRadius = (cases) => {
    if (cases >= 50) return 20;
    if (cases >= 30) return 15;
    if (cases >= 15) return 12;
    return 8;
  };
  
  const getMarkerColor = (riskLevel) => {
    return getRiskColor(riskLevel).hex;
  };

  return (
    <div 
      data-testid="dengue-map"
      className={cn(
        'h-[600px] w-full rounded-xl overflow-hidden border border-slate-800',
        'shadow-2xl',
        className
      )}
    >
      <MapContainer
        center={QC_CENTER}
        zoom={QC_ZOOM}
        style={{ height: '100%', width: '100%' }}
        zoomControl={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://carto.com/">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        
        <MapController center={mapCenter} zoom={QC_ZOOM} />
        
        {markers.map((marker, index) => (
          <CircleMarker
            key={`${marker.barangay}-${index}`}
            center={[marker.latitude, marker.longitude]}
            radius={getMarkerRadius(marker.cases)}
            pathOptions={{
              color: getMarkerColor(marker.risk_level),
              fillColor: getMarkerColor(marker.risk_level),
              fillOpacity: 0.6,
              weight: 2
            }}
            eventHandlers={{
              click: () => onMarkerClick && onMarkerClick(marker)
            }}
          >
            <Popup>
              <div className="min-w-[200px]">
                <h3 className="font-semibold text-slate-100 text-lg mb-1">
                  {marker.barangay}
                </h3>
                <p className="text-slate-400 text-sm mb-3">{marker.district}</p>
                
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Cases:</span>
                    <span className="text-red-400 font-semibold">{formatNumber(marker.cases)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Deaths:</span>
                    <span className="text-slate-300">{marker.deaths}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Risk Level:</span>
                    <span 
                      className="font-medium capitalize"
                      style={{ color: getMarkerColor(marker.risk_level) }}
                    >
                      {marker.risk_level}
                    </span>
                  </div>
                </div>
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}

export function MapLegend({ className }) {
  const levels = [
    { level: 'low', label: 'Low (< 15 cases)' },
    { level: 'moderate', label: 'Moderate (15-29)' },
    { level: 'high', label: 'High (30-49)' },
    { level: 'critical', label: 'Critical (50+)' }
  ];
  
  return (
    <div 
      data-testid="map-legend"
      className={cn(
        'bg-slate-900/90 backdrop-blur-sm border border-slate-800 rounded-lg p-4',
        className
      )}
    >
      <h4 className="text-slate-200 font-medium mb-3">Risk Levels</h4>
      <div className="space-y-2">
        {levels.map(({ level, label }) => (
          <div key={level} className="flex items-center gap-3">
            <div 
              className="w-4 h-4 rounded-full"
              style={{ backgroundColor: getRiskColor(level).hex }}
            />
            <span className="text-slate-400 text-sm">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
