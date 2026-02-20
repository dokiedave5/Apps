import React, { useState, useEffect } from 'react';
import { TrendChart, DistrictBarChart } from '@/components/ui/Charts';
import { StatCard } from '@/components/ui/StatCard';
import { cn, formatDate, formatNumber } from '@/lib/utils';
import { 
  Calendar, 
  TrendingUp, 
  TrendingDown, 
  BarChart3,
  PieChart,
  Download,
  Filter
} from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export function TrendsPage() {
  const [trends, setTrends] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [stats, setStats] = useState(null);
  const [period, setPeriod] = useState(30);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [period]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [trendsRes, districtsRes, statsRes] = await Promise.all([
        fetch(`${API_URL}/api/trends?days=${period}`),
        fetch(`${API_URL}/api/cases/by-district`),
        fetch(`${API_URL}/api/statistics`)
      ]);

      const [trendsData, districtsData, statsData] = await Promise.all([
        trendsRes.json(),
        districtsRes.json(),
        statsRes.json()
      ]);

      setTrends(trendsData);
      setDistricts(districtsData);
      setStats(statsData);
    } catch (err) {
      console.error('Failed to fetch trends data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Calculate trend metrics
  const calculateTrend = () => {
    if (trends.length < 2) return { change: 0, direction: 'stable' };
    
    const recent = trends.slice(-7).reduce((sum, t) => sum + t.cases, 0);
    const previous = trends.slice(-14, -7).reduce((sum, t) => sum + t.cases, 0);
    
    if (previous === 0) return { change: 0, direction: 'stable' };
    
    const change = ((recent - previous) / previous * 100).toFixed(1);
    const direction = recent > previous ? 'up' : recent < previous ? 'down' : 'stable';
    
    return { change: Math.abs(change), direction };
  };

  const trendMetrics = calculateTrend();

  // Get top affected districts
  const topDistricts = [...districts].sort((a, b) => b.total_cases - a.total_cases).slice(0, 5);

  const periodOptions = [
    { value: 7, label: '7 Days' },
    { value: 14, label: '14 Days' },
    { value: 30, label: '30 Days' },
    { value: 60, label: '60 Days' },
    { value: 90, label: '90 Days' }
  ];

  return (
    <div className="min-h-screen bg-slate-950 pt-20">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-100 mb-2">
              Historical Trends
            </h1>
            <p className="text-slate-400">
              Analyze dengue case patterns and district-level statistics
            </p>
          </div>

          {/* Period Filter */}
          <div className="flex items-center gap-2">
            <Calendar className="text-slate-400" size={18} />
            <select
              value={period}
              onChange={(e) => setPeriod(Number(e.target.value))}
              data-testid="period-filter"
              className="bg-slate-900 border border-slate-800 text-slate-200 rounded-lg px-4 py-2 focus:border-sky-500 focus:outline-none"
            >
              {periodOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  Last {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard 
            title="Total Cases" 
            value={stats?.total_cases || 0}
            icon="cases"
            type="cases"
          />
          <StatCard 
            title="Period Trend" 
            value={`${trendMetrics.change}%`}
            icon="active"
            type="active"
            trend={trendMetrics.direction === 'up' ? 'up' : 'down'}
            trendValue={trendMetrics.direction === 'up' ? 'Increasing' : 'Decreasing'}
          />
          <StatCard 
            title="Affected Barangays" 
            value={stats?.affected_barangays || 0}
            icon="barangays"
            type="default"
          />
          <StatCard 
            title="Fatality Rate" 
            value={`${stats?.fatality_rate || 0}%`}
            icon="deaths"
            type="deaths"
          />
        </div>

        {/* Main Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Trend Line Chart */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <TrendingUp className="text-sky-400" size={20} />
                <h2 className="text-xl font-semibold text-slate-100">
                  Cases Over Time
                </h2>
              </div>
              <div className={cn(
                'flex items-center gap-1 text-sm px-3 py-1 rounded-full',
                trendMetrics.direction === 'up' 
                  ? 'bg-red-500/10 text-red-400'
                  : 'bg-emerald-500/10 text-emerald-400'
              )}>
                {trendMetrics.direction === 'up' ? (
                  <TrendingUp size={14} />
                ) : (
                  <TrendingDown size={14} />
                )}
                {trendMetrics.change}%
              </div>
            </div>
            <TrendChart data={trends} />
          </div>

          {/* District Bar Chart */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <BarChart3 className="text-sky-400" size={20} />
              <h2 className="text-xl font-semibold text-slate-100">
                Cases by District
              </h2>
            </div>
            <DistrictBarChart data={districts} />
          </div>
        </div>

        {/* District Details Table */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden">
          <div className="p-6 border-b border-slate-800">
            <h2 className="text-xl font-semibold text-slate-100">
              District Breakdown
            </h2>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full" data-testid="district-table">
              <thead className="bg-slate-800/50">
                <tr>
                  <th className="text-left text-slate-400 text-sm font-medium px-6 py-4">District</th>
                  <th className="text-right text-slate-400 text-sm font-medium px-6 py-4">Total Cases</th>
                  <th className="text-right text-slate-400 text-sm font-medium px-6 py-4">Deaths</th>
                  <th className="text-right text-slate-400 text-sm font-medium px-6 py-4">Recoveries</th>
                  <th className="text-right text-slate-400 text-sm font-medium px-6 py-4">Affected Areas</th>
                  <th className="text-right text-slate-400 text-sm font-medium px-6 py-4">Fatality Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {districts.map((district) => {
                  const fatalityRate = district.total_cases > 0 
                    ? (district.total_deaths / district.total_cases * 100).toFixed(2)
                    : 0;
                  
                  return (
                    <tr 
                      key={district.district}
                      className="hover:bg-slate-800/30 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: district.color }}
                          />
                          <span className="text-slate-200 font-medium">
                            {district.district}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className="text-red-400 font-semibold">
                          {formatNumber(district.total_cases)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right text-slate-300">
                        {district.total_deaths}
                      </td>
                      <td className="px-6 py-4 text-right text-emerald-400">
                        {district.total_recoveries}
                      </td>
                      <td className="px-6 py-4 text-right text-slate-300">
                        {district.affected_barangays}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className={cn(
                          'px-2 py-1 rounded text-xs font-medium',
                          fatalityRate > 5 ? 'bg-red-500/20 text-red-400' :
                          fatalityRate > 2 ? 'bg-amber-500/20 text-amber-400' :
                          'bg-emerald-500/20 text-emerald-400'
                        )}>
                          {fatalityRate}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Daily Data Table */}
        {trends.length > 0 && (
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden mt-8">
            <div className="p-6 border-b border-slate-800">
              <h2 className="text-xl font-semibold text-slate-100">
                Daily Records
              </h2>
            </div>
            
            <div className="overflow-x-auto max-h-[400px]">
              <table className="w-full">
                <thead className="bg-slate-800/50 sticky top-0">
                  <tr>
                    <th className="text-left text-slate-400 text-sm font-medium px-6 py-4">Date</th>
                    <th className="text-right text-slate-400 text-sm font-medium px-6 py-4">New Cases</th>
                    <th className="text-right text-slate-400 text-sm font-medium px-6 py-4">Deaths</th>
                    <th className="text-right text-slate-400 text-sm font-medium px-6 py-4">Recoveries</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {[...trends].reverse().map((day, index) => (
                    <tr 
                      key={day.date}
                      className="hover:bg-slate-800/30 transition-colors"
                    >
                      <td className="px-6 py-3 text-slate-200">
                        {formatDate(day.date)}
                      </td>
                      <td className="px-6 py-3 text-right text-red-400 font-medium">
                        +{day.cases}
                      </td>
                      <td className="px-6 py-3 text-right text-slate-400">
                        {day.deaths}
                      </td>
                      <td className="px-6 py-3 text-right text-emerald-400">
                        {day.recoveries}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
