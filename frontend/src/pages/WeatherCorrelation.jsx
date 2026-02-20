import React, { useEffect, useState } from "react";
import { Thermometer, CloudRain, Droplets, TrendingUp, Info } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend,
  ScatterChart,
  Scatter,
  ZAxis
} from "recharts";
import { fetchWeatherCorrelation } from "@/lib/api";
import { toast } from "sonner";

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="custom-tooltip">
        <p className="font-medium mb-2">{label}</p>
        {payload.map((entry, index) => (
          <p key={index} style={{ color: entry.color }}>
            {entry.name}: {entry.value}
            {entry.name === 'Temperature' ? '°C' : 
             entry.name === 'Rainfall' ? 'mm' : 
             entry.name === 'Humidity' ? '%' : ''}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const getCorrelationStrength = (value) => {
  const abs = Math.abs(value);
  if (abs >= 0.7) return { label: 'Strong', color: 'bg-green-500' };
  if (abs >= 0.4) return { label: 'Moderate', color: 'bg-amber-500' };
  return { label: 'Weak', color: 'bg-slate-400' };
};

export default function WeatherCorrelation() {
  const [correlationData, setCorrelationData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await fetchWeatherCorrelation();
        setCorrelationData(data);
      } catch (error) {
        toast.error("Failed to load weather correlation data");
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

  const chartData = correlationData?.combined_data?.map(d => ({
    week: `W${d.week}`,
    cases: d.cases,
    temperature: d.temperature,
    rainfall: d.rainfall,
    humidity: d.humidity
  })) || [];

  const tempCorr = getCorrelationStrength(correlationData?.temperature_correlation || 0);
  const rainCorr = getCorrelationStrength(correlationData?.rainfall_correlation || 0);
  const humidCorr = getCorrelationStrength(correlationData?.humidity_correlation || 0);

  return (
    <div className="p-6 md:p-8 animate-fade-in" data-testid="weather-correlation-page">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-heading text-3xl font-bold text-slate-900">
          Weather Correlation Analysis
        </h1>
        <p className="text-slate-500 mt-1">
          Understanding the relationship between weather patterns and dengue outbreaks
        </p>
      </div>

      {/* Correlation Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Card className="card-hover" data-testid="temp-correlation">
          <CardContent className="p-5">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <Thermometer className="w-6 h-6 text-orange-600" />
              </div>
              <Badge className={tempCorr.color}>{tempCorr.label}</Badge>
            </div>
            <p className="text-sm text-slate-500 font-medium">Temperature Correlation</p>
            <p className="font-heading text-3xl font-bold text-slate-900 mt-1">
              {(correlationData?.temperature_correlation * 100).toFixed(1)}%
            </p>
            <Progress 
              value={Math.abs(correlationData?.temperature_correlation || 0) * 100} 
              className="mt-3 h-2"
            />
            <p className="text-xs text-slate-400 mt-2">
              {correlationData?.temperature_correlation > 0 ? 'Positive' : 'Negative'} relationship
            </p>
          </CardContent>
        </Card>

        <Card className="card-hover" data-testid="rainfall-correlation">
          <CardContent className="p-5">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <CloudRain className="w-6 h-6 text-blue-600" />
              </div>
              <Badge className={rainCorr.color}>{rainCorr.label}</Badge>
            </div>
            <p className="text-sm text-slate-500 font-medium">Rainfall Correlation</p>
            <p className="font-heading text-3xl font-bold text-slate-900 mt-1">
              {(correlationData?.rainfall_correlation * 100).toFixed(1)}%
            </p>
            <Progress 
              value={Math.abs(correlationData?.rainfall_correlation || 0) * 100} 
              className="mt-3 h-2"
            />
            <p className="text-xs text-slate-400 mt-2">
              {correlationData?.rainfall_correlation > 0 ? 'Positive' : 'Negative'} relationship
            </p>
          </CardContent>
        </Card>

        <Card className="card-hover" data-testid="humidity-correlation">
          <CardContent className="p-5">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 bg-cyan-100 rounded-lg flex items-center justify-center">
                <Droplets className="w-6 h-6 text-cyan-600" />
              </div>
              <Badge className={humidCorr.color}>{humidCorr.label}</Badge>
            </div>
            <p className="text-sm text-slate-500 font-medium">Humidity Correlation</p>
            <p className="font-heading text-3xl font-bold text-slate-900 mt-1">
              {(correlationData?.humidity_correlation * 100).toFixed(1)}%
            </p>
            <Progress 
              value={Math.abs(correlationData?.humidity_correlation || 0) * 100} 
              className="mt-3 h-2"
            />
            <p className="text-xs text-slate-400 mt-2">
              {correlationData?.humidity_correlation > 0 ? 'Positive' : 'Negative'} relationship
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Combined Chart */}
      <Card className="mb-8" data-testid="combined-trends-chart">
        <CardHeader>
          <CardTitle className="font-heading text-lg">Cases vs Weather Factors</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData.slice(-24)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis 
                  dataKey="week" 
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  axisLine={{ stroke: '#e2e8f0' }}
                />
                <YAxis 
                  yAxisId="left"
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  axisLine={{ stroke: '#e2e8f0' }}
                />
                <YAxis 
                  yAxisId="right"
                  orientation="right"
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  axisLine={{ stroke: '#e2e8f0' }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Line 
                  yAxisId="left"
                  type="monotone" 
                  dataKey="cases" 
                  stroke="#0284c7" 
                  strokeWidth={2}
                  dot={false}
                  name="Dengue Cases"
                />
                <Line 
                  yAxisId="right"
                  type="monotone" 
                  dataKey="rainfall" 
                  stroke="#3b82f6" 
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={false}
                  name="Rainfall (mm)"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Weather Factors Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Temperature Trend */}
        <Card data-testid="temperature-chart">
          <CardHeader>
            <CardTitle className="font-heading text-lg flex items-center gap-2">
              <Thermometer className="w-5 h-5 text-orange-600" />
              Temperature Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData.slice(-24)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line 
                    type="monotone" 
                    dataKey="temperature" 
                    stroke="#f97316" 
                    strokeWidth={2}
                    dot={false}
                    name="Temperature"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Humidity Trend */}
        <Card data-testid="humidity-chart">
          <CardHeader>
            <CardTitle className="font-heading text-lg flex items-center gap-2">
              <Droplets className="w-5 h-5 text-cyan-600" />
              Humidity Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData.slice(-24)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line 
                    type="monotone" 
                    dataKey="humidity" 
                    stroke="#06b6d4" 
                    strokeWidth={2}
                    dot={false}
                    name="Humidity"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Insight Card */}
      <Card className="mt-6 bg-sky-50 border-sky-200" data-testid="weather-insight">
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 bg-sky-100 rounded-lg flex items-center justify-center">
              <Info className="w-5 h-5 text-sky-600" />
            </div>
            <div>
              <h3 className="font-heading font-semibold text-sky-900">Key Insights</h3>
              <ul className="mt-2 space-y-2 text-sm text-sky-800">
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-sky-600"></span>
                  <span>
                    <strong>Rainfall</strong> shows the strongest correlation with dengue cases, 
                    as stagnant water from rain creates breeding grounds for mosquitoes.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-sky-600"></span>
                  <span>
                    <strong>High humidity</strong> (above 80%) extends mosquito lifespan and 
                    increases disease transmission rates.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-sky-600"></span>
                  <span>
                    Peak transmission typically occurs 2-4 weeks after heavy rainfall events.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
