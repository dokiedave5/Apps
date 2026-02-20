import React, { useEffect, useState } from "react";
import { TrendingUp, AlertTriangle, Calendar, Info } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Area,
  AreaChart,
  Legend,
  ReferenceLine
} from "recharts";
import { fetchForecast, fetchWeeklyDengueData } from "@/lib/api";
import { toast } from "sonner";

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="custom-tooltip">
        <p className="font-medium mb-2">{label}</p>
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

const getRiskColor = (level) => {
  switch (level) {
    case 'critical': return 'bg-red-600';
    case 'high': return 'bg-red-500';
    case 'medium': return 'bg-amber-500';
    default: return 'bg-green-500';
  }
};

const getRiskBgColor = (level) => {
  switch (level) {
    case 'critical': return 'bg-red-50 border-red-200';
    case 'high': return 'bg-red-50 border-red-100';
    case 'medium': return 'bg-amber-50 border-amber-100';
    default: return 'bg-green-50 border-green-100';
  }
};

export default function Forecasting() {
  const [forecast, setForecast] = useState([]);
  const [historicalData, setHistoricalData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [forecastRes, historicalRes] = await Promise.all([
          fetchForecast(12),
          fetchWeeklyDengueData(12)
        ]);
        setForecast(forecastRes);
        setHistoricalData(historicalRes);
      } catch (error) {
        toast.error("Failed to load forecast data");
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

  // Combine historical and forecast data for chart
  const chartData = [
    ...historicalData.map(d => ({
      week: `W${d.week}`,
      actual: d.total_cases,
      type: 'historical'
    })),
    ...forecast.map(f => ({
      week: `W${f.week}`,
      predicted: f.predicted_cases,
      lower: f.lower_bound,
      upper: f.upper_bound,
      risk: f.risk_level,
      type: 'forecast'
    }))
  ];

  const averageForecast = Math.round(forecast.reduce((sum, f) => sum + f.predicted_cases, 0) / forecast.length);
  const maxRisk = forecast.reduce((max, f) => {
    const riskOrder = { critical: 4, high: 3, medium: 2, low: 1 };
    return riskOrder[f.risk_level] > riskOrder[max] ? f.risk_level : max;
  }, 'low');

  return (
    <div className="p-6 md:p-8 animate-fade-in" data-testid="forecasting-page">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-heading text-3xl font-bold text-slate-900">
          Dengue Case Forecasting
        </h1>
        <p className="text-slate-500 mt-1">
          Time-series predictions based on historical trends and seasonal patterns
        </p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <Card className="card-hover" data-testid="stat-avg-forecast">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500 font-medium">Avg. Weekly Forecast</p>
                <p className="font-heading text-3xl font-bold text-slate-900 mt-1">
                  {averageForecast}
                </p>
              </div>
              <div className="w-10 h-10 bg-sky-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-sky-600" />
              </div>
            </div>
            <p className="text-sm text-slate-400 mt-2">cases per week</p>
          </CardContent>
        </Card>

        <Card className="card-hover" data-testid="stat-forecast-period">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500 font-medium">Forecast Period</p>
                <p className="font-heading text-3xl font-bold text-slate-900 mt-1">
                  {forecast.length}
                </p>
              </div>
              <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                <Calendar className="w-5 h-5 text-amber-600" />
              </div>
            </div>
            <p className="text-sm text-slate-400 mt-2">weeks ahead</p>
          </CardContent>
        </Card>

        <Card className="card-hover" data-testid="stat-max-risk">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500 font-medium">Peak Risk Level</p>
                <Badge className={`mt-2 ${getRiskColor(maxRisk)}`}>
                  {maxRisk.toUpperCase()}
                </Badge>
              </div>
              <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
            </div>
            <p className="text-sm text-slate-400 mt-2">during forecast period</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Forecast Chart */}
      <Card className="mb-8" data-testid="forecast-chart">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="font-heading text-lg">Historical vs Forecast</CardTitle>
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-sky-600"></div>
                <span className="text-slate-600">Actual</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                <span className="text-slate-600">Predicted</span>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="actualGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0284c7" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#0284c7" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="predictedGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="rangeGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#94a3b8" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#94a3b8" stopOpacity={0}/>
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
                <ReferenceLine 
                  x={`W${historicalData.length > 0 ? historicalData[historicalData.length - 1].week : 0}`} 
                  stroke="#94a3b8" 
                  strokeDasharray="5 5"
                  label={{ value: 'Forecast Start', position: 'top', fill: '#94a3b8', fontSize: 11 }}
                />
                <Area 
                  type="monotone" 
                  dataKey="upper" 
                  stroke="none"
                  fill="url(#rangeGradient)"
                  name="Upper Bound"
                />
                <Area 
                  type="monotone" 
                  dataKey="actual" 
                  stroke="#0284c7" 
                  strokeWidth={2}
                  fill="url(#actualGradient)"
                  name="Actual Cases"
                />
                <Area 
                  type="monotone" 
                  dataKey="predicted" 
                  stroke="#10b981" 
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  fill="url(#predictedGradient)"
                  name="Predicted Cases"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Forecast Details */}
      <Card data-testid="forecast-details">
        <CardHeader>
          <CardTitle className="font-heading text-lg">Weekly Forecast Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Week</th>
                  <th>Date</th>
                  <th>Predicted Cases</th>
                  <th>Range (95% CI)</th>
                  <th>Risk Level</th>
                </tr>
              </thead>
              <tbody>
                {forecast.map((f, idx) => (
                  <tr key={idx}>
                    <td className="font-medium">Week {f.week}</td>
                    <td className="text-slate-500">{f.date}</td>
                    <td className="font-heading font-semibold">{f.predicted_cases}</td>
                    <td className="text-slate-500 font-mono text-sm">
                      {f.lower_bound} - {f.upper_bound}
                    </td>
                    <td>
                      <Badge className={getRiskColor(f.risk_level)}>
                        {f.risk_level}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Methodology Note */}
      <Card className="mt-6 bg-slate-50 border-slate-200" data-testid="methodology-note">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-slate-500 mt-0.5" />
            <div>
              <p className="font-medium text-slate-700">Methodology</p>
              <p className="text-sm text-slate-500 mt-1">
                Forecasts are generated using time-series analysis with seasonal adjustments based on historical 
                patterns. Risk levels are determined by predicted case counts relative to historical averages 
                and healthcare capacity thresholds.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
