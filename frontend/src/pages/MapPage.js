import React, { useState, useEffect } from 'react';
import { DengueMap, MapLegend } from '@/components/ui/DengueMap';
import { StatCard } from '@/components/ui/StatCard';
import { cn } from '@/lib/utils';
import { Filter, X, MapPin, ChevronDown } from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export function MapPage() {
  const [mapData, setMapData] = useState([]);
  const [districts, setDistricts] = useState({});
  const [districtStats, setDistrictStats] = useState([]);
  const [selectedDistrict, setSelectedDistrict] = useState(null);
  const [selectedMarker, setSelectedMarker] = useState(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [mapRes, districtsRes, statsRes] = await Promise.all([
        fetch(`${API_URL}/api/cases/map-data`),
        fetch(`${API_URL}/api/districts`),
        fetch(`${API_URL}/api/cases/by-district`)
      ]);

      const [mapDataRes, districtsData, statsData] = await Promise.all([
        mapRes.json(),
        districtsRes.json(),
        statsRes.json()
      ]);

      setMapData(mapDataRes);
      setDistricts(districtsData);
      setDistrictStats(statsData);
    } catch (err) {
      console.error('Failed to fetch map data:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredData = selectedDistrict 
    ? mapData.filter(m => m.district === selectedDistrict)
    : mapData;

  const handleMarkerClick = (marker) => {
    setSelectedMarker(marker);
  };

  const handleDistrictSelect = (district) => {
    setSelectedDistrict(district === selectedDistrict ? null : district);
    setFilterOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 pt-20">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-100 mb-2">
              Dengue Case Map
            </h1>
            <p className="text-slate-400">
              Interactive map showing dengue cases across Quezon City barangays
            </p>
          </div>

          {/* District Filter */}
          <div className="relative">
            <button
              onClick={() => setFilterOpen(!filterOpen)}
              data-testid="district-filter-btn"
              className={cn(
                'flex items-center gap-2 px-4 py-2.5 rounded-lg border transition-all',
                selectedDistrict 
                  ? 'bg-sky-500/10 border-sky-500/30 text-sky-400'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
              )}
            >
              <Filter size={18} />
              {selectedDistrict || 'All Districts'}
              <ChevronDown size={16} className={cn(
                'transition-transform',
                filterOpen && 'rotate-180'
              )} />
            </button>

            {filterOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-slate-900 border border-slate-800 rounded-lg shadow-xl z-50 overflow-hidden">
                <button
                  onClick={() => handleDistrictSelect(null)}
                  className={cn(
                    'w-full px-4 py-3 text-left hover:bg-slate-800 transition-colors',
                    !selectedDistrict ? 'text-sky-400 bg-sky-500/10' : 'text-slate-300'
                  )}
                >
                  All Districts
                </button>
                {Object.keys(districts).map((district) => (
                  <button
                    key={district}
                    onClick={() => handleDistrictSelect(district)}
                    className={cn(
                      'w-full px-4 py-3 text-left hover:bg-slate-800 transition-colors',
                      selectedDistrict === district 
                        ? 'text-sky-400 bg-sky-500/10' 
                        : 'text-slate-300'
                    )}
                  >
                    {district}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Map */}
          <div className="lg:col-span-3 relative">
            <DengueMap 
              markers={filteredData}
              onMarkerClick={handleMarkerClick}
              selectedDistrict={selectedDistrict}
            />
            
            {/* Legend Overlay */}
            <div className="absolute bottom-4 left-4 z-[1000]">
              <MapLegend />
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Selected Marker Info */}
            {selectedMarker && (
              <div 
                data-testid="marker-details"
                className="bg-slate-900/90 backdrop-blur-sm border border-slate-800 rounded-xl p-4"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-slate-100 font-semibold">
                      {selectedMarker.barangay}
                    </h3>
                    <p className="text-slate-400 text-sm">{selectedMarker.district}</p>
                  </div>
                  <button 
                    onClick={() => setSelectedMarker(null)}
                    className="text-slate-400 hover:text-slate-200"
                  >
                    <X size={18} />
                  </button>
                </div>
                
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Cases</span>
                    <span className="text-red-400 font-semibold">{selectedMarker.cases}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Deaths</span>
                    <span className="text-slate-300">{selectedMarker.deaths}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Risk Level</span>
                    <span className={cn(
                      'font-medium capitalize',
                      selectedMarker.risk_level === 'critical' && 'text-red-400',
                      selectedMarker.risk_level === 'high' && 'text-orange-400',
                      selectedMarker.risk_level === 'moderate' && 'text-amber-400',
                      selectedMarker.risk_level === 'low' && 'text-emerald-400'
                    )}>
                      {selectedMarker.risk_level}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* District Stats */}
            <div className="bg-slate-900/90 backdrop-blur-sm border border-slate-800 rounded-xl p-4">
              <h3 className="text-slate-100 font-semibold mb-4">District Overview</h3>
              <div className="space-y-3">
                {districtStats.map((stat) => (
                  <button
                    key={stat.district}
                    onClick={() => handleDistrictSelect(stat.district)}
                    data-testid={`district-btn-${stat.district.replace(' ', '-')}`}
                    className={cn(
                      'w-full flex items-center justify-between p-3 rounded-lg transition-all text-left',
                      selectedDistrict === stat.district
                        ? 'bg-sky-500/10 border border-sky-500/30'
                        : 'bg-slate-800/50 hover:bg-slate-800'
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: stat.color }}
                      />
                      <span className="text-slate-200 text-sm">{stat.district}</span>
                    </div>
                    <span className="text-red-400 font-semibold text-sm">
                      {stat.total_cases}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Stats */}
            <div className="bg-slate-900/90 backdrop-blur-sm border border-slate-800 rounded-xl p-4">
              <h3 className="text-slate-100 font-semibold mb-4">
                {selectedDistrict || 'All Districts'}
              </h3>
              <div className="space-y-4">
                <div>
                  <p className="text-slate-400 text-sm">Total Markers</p>
                  <p className="text-2xl font-bold text-slate-100">{filteredData.length}</p>
                </div>
                <div>
                  <p className="text-slate-400 text-sm">Total Cases</p>
                  <p className="text-2xl font-bold text-red-400">
                    {filteredData.reduce((sum, m) => sum + m.cases, 0)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
