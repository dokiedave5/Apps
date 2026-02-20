import React, { useEffect, useState } from "react";
import { 
  Activity, 
  Users, 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown,
  MapPin,
  Calendar,
  ArrowRight
} from "lucide-react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from "recharts";
import { fetchDengueSummary, fetchWeeklyDengueData, fetchAlerts, fetchForecast } from "@/lib/api";
import { toast } from "sonner";

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="custom-tooltip">
        <p className="font-medium">{label}</p>
        {payload.map((entry, index) => (
          <p key={index} style={{ color: entry.color }}>
            {entry.name}: {entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [weeklyData, setWeeklyData] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [summaryRes, weeklyRes, alertsRes, forecastRes] = await Promise.all([
          fetchDengueSummary(),
          fetchWeeklyDengueData(24),
          fetchAlerts(),
          fetchForecast(4)
        ]);
        setSummary(summaryRes);
        setWeeklyData(weeklyRes);
        setAlerts(alertsRes);
        setForecast(forecastRes);
      } catch (error) {
        toast.error("Failed to load dashboard data");
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="spinner" data-testid="loading-spinner"></div>
      </div>
    );
  }

  const chartData = weeklyData.map(d => ({
    week: `W${d.week}`,
    cases: d.total_cases,
    deaths: d.deaths
  }));

  return (
    <div className="p-6 md:p-8 animate-fade-in" data-testid="dashboard-page">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 text-sm text-slate-500 mb-2">
          <Calendar className="w-4 h-4" />
          <span>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
        </div>
        <h1 className="font-heading text-3xl font-bold text-slate-900">
          Dengue Surveillance Dashboard
        </h1>
        <p className="text-slate-500 mt-1">
          Real-time monitoring of dengue cases in Quezon City
        </p>
      </div>

      {/* Outbreak Alert Banner */}
      {summary?.outbreak_status === "ACTIVE" && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 flex items-center gap-4 animate-pulse-slow" data-testid="outbreak-alert">
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
            <AlertTriangle className="w-6 h-6 text-red-600" />
          </div>
          <div className="flex-1">
            <h3 className="font-heading font-semibold text-red-800">Dengue Outbreak Active</h3>
            <p className="text-red-700 text-sm">
              {Math.abs(summary.trend_percentage)}% increase in cases. Enhanced surveillance in effect.
            </p>
          </div>
          <Link to="/alerts">
            <Button variant="destructive" size="sm" data-testid="view-alerts-btn">
              View Alerts
            </Button>
          </Link>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card className="card-hover" data-testid="stat-total-cases">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500 font-medium">Total Cases (YTD)</p>
                <p className="font-heading text-3xl font-bold text-slate-900 mt-1">
                  {summary?.total_cases?.toLocaleString() || 0}
                </p>
              </div>
              <div className="w-10 h-10 bg-sky-100 rounded-lg flex items-center justify-center">
                <Activity className="w-5 h-5 text-sky-600" />
              </div>
            </div>
            <div className="flex items-center gap-1 mt-3 text-sm">
              {summary?.trend_percentage > 0 ? (
                <>
                  <TrendingUp className="w-4 h-4 text-red-500" />
                  <span className="text-red-600 font-medium">+{summary.trend_percentage}%</span>
                </>
              ) : (
                <>
                  <TrendingDown className="w-4 h-4 text-green-500" />
                  <span className="text-green-600 font-medium">{summary?.trend_percentage}%</span>
                </>
              )}
              <span className="text-slate-400">vs last month</span>
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover" data-testid="stat-deaths">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500 font-medium">Total Deaths</p>
                <p className="font-heading text-3xl font-bold text-slate-900 mt-1">
                  {summary?.total_deaths || 0}
                </p>
              </div>
              <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                <Users className="w-5 h-5 text-red-600" />
              </div>
            </div>
            <div className="mt-3 text-sm text-slate-500">
              Fatality Rate: <span className="font-medium text-slate-700">{summary?.fatality_rate}%</span>
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover" data-testid="stat-current-week">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500 font-medium">This Week</p>
                <p className="font-heading text-3xl font-bold text-slate-900 mt-1">
                  {summary?.current_week?.total_cases || 0}
                </p>
              </div>
              <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                <Calendar className="w-5 h-5 text-amber-600" />
              </div>
            </div>
            <div className="mt-3 text-sm text-slate-500">
              Week {summary?.current_week?.week || '-'}
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover" data-testid="stat-top-hotspot">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500 font-medium">Top Hotspot</p>
                <p className="font-heading text-lg font-bold text-slate-900 mt-1 truncate">
                  {summary?.hotspots?.[0]?.name || '-'}
                </p>
              </div>
              <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                <MapPin className="w-5 h-5 text-orange-600" />
              </div>
            </div>
            <div className="mt-3 text-sm text-slate-500">
              {summary?.hotspots?.[0]?.cases?.toLocaleString() || 0} cases
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Main Chart */}
        <Card className="lg:col-span-2" data-testid="weekly-trends-chart">
          <CardHeader className="pb-2">
            <CardTitle className="font-heading text-lg">Weekly Case Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="caseGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0284c7" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#0284c7" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis 
                    dataKey="week" 
                    tick={{ fontSize: 12, fill: '#64748b' }}
                    axisLine={{ stroke: '#e2e8f0' }}
                  />
                  <YAxis 
                    tick={{ fontSize: 12, fill: '#64748b' }}
                    axisLine={{ stroke: '#e2e8f0' }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area 
                    type="monotone" 
                    dataKey="cases" 
                    stroke="#0284c7" 
                    strokeWidth={2}
                    fill="url(#caseGradient)"
                    name="Cases"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Forecast Preview */}
        <Card data-testid="forecast-preview">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="font-heading text-lg">4-Week Forecast</CardTitle>
              <Link to="/forecast">
                <Button variant="ghost" size="sm" className="text-sky-600">
                  View Full <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {forecast.map((f, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-slate-700">Week {f.week}</p>
                    <p className="text-xs text-slate-400">{f.date}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-heading font-semibold text-slate-900">{f.predicted_cases}</p>
                    <Badge 
                      className={`text-xs ${
                        f.risk_level === 'critical' ? 'bg-red-600' :
                        f.risk_level === 'high' ? 'bg-red-500' :
                        f.risk_level === 'medium' ? 'bg-amber-500' : 'bg-green-500'
                      }`}
                    >
                      {f.risk_level}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Hotspots */}
        <Card data-testid="hotspots-card">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="font-heading text-lg">District Hotspots</CardTitle>
              <Link to="/districts">
                <Button variant="ghost" size="sm" className="text-sky-600">
                  View All <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {summary?.hotspots?.map((hotspot, idx) => (
                <div key={idx} className="flex items-center gap-4 p-3 bg-slate-50 rounded-lg">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-heading font-bold text-sm ${
                    idx === 0 ? 'bg-red-100 text-red-700' :
                    idx === 1 ? 'bg-amber-100 text-amber-700' : 'bg-slate-200 text-slate-700'
                  }`}>
                    {idx + 1}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-slate-800">{hotspot.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-heading font-semibold text-slate-900">{hotspot.cases.toLocaleString()}</p>
                    <p className="text-xs text-slate-400">cases</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Alerts */}
        <Card data-testid="recent-alerts-card">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="font-heading text-lg">Recent Alerts</CardTitle>
              <Link to="/alerts">
                <Button variant="ghost" size="sm" className="text-sky-600">
                  View All <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {alerts.slice(0, 3).map((alert, idx) => (
                <div 
                  key={idx} 
                  className={`alert-item ${alert.severity}`}
                >
                  <div className="flex items-start gap-3">
                    <AlertTriangle className={`w-5 h-5 mt-0.5 ${
                      alert.severity === 'high' ? 'text-red-600' :
                      alert.severity === 'medium' ? 'text-amber-600' : 'text-blue-600'
                    }`} />
                    <div>
                      <p className="font-medium">{alert.title}</p>
                      <p className="text-sm opacity-80 mt-0.5">{alert.message}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
