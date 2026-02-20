import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { StatCard, RiskBadge, AlertBanner } from '@/components/ui/StatCard';
import { TrendChart, DistrictBarChart } from '@/components/ui/Charts';
import { WeatherWidget, WeatherForecastCard } from '@/components/ui/WeatherWidget';
import { DengueMap, MapLegend } from '@/components/ui/DengueMap';
import { 
  ArrowRight, 
  RefreshCw, 
  Brain,
  MapPin,
  Calendar,
  AlertTriangle
} from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export function Dashboard() {
  const [stats, setStats] = useState(null);
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [trends, setTrends] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [mapData, setMapData] = useState([]);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [predicting, setPredicting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, weatherRes, forecastRes, trendsRes, districtsRes, mapRes, predRes] = await Promise.all([
        fetch(`${API_URL}/api/statistics`),
        fetch(`${API_URL}/api/weather/current`),
        fetch(`${API_URL}/api/weather/forecast`),
        fetch(`${API_URL}/api/trends?days=30`),
        fetch(`${API_URL}/api/cases/by-district`),
        fetch(`${API_URL}/api/cases/map-data`),
        fetch(`${API_URL}/api/predictions`)
      ]);

      const [statsData, weatherData, forecastData, trendsData, districtsData, mapDataRes, predData] = await Promise.all([
        statsRes.json(),
        weatherRes.json(),
        forecastRes.json(),
        trendsRes.json(),
        districtsRes.json(),
        mapRes.json(),
        predRes.json()
      ]);

      setStats(statsData);
      setWeather(weatherData);
      setForecast(forecastData);
      setTrends(trendsData);
      setDistricts(districtsData);
      setMapData(mapDataRes);
      if (predData.length > 0) {
        setPrediction(predData[0]);
      }
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  };

  const generatePrediction = async () => {
    setPredicting(true);
    try {
      const res = await fetch(`${API_URL}/api/predictions/generate`, {
        method: 'POST',
        credentials: 'include'
      });
      const data = await res.json();
      setPrediction(data);
    } catch (err) {
      console.error('Failed to generate prediction:', err);
    } finally {
      setPredicting(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Hero Section */}
      <section 
        data-testid="hero-section"
        className="relative pt-20 pb-16 overflow-hidden"
      >
        <div 
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: `url(https://images.unsplash.com/photo-1744383504001-5820e56e685d?crop=entropy&cs=srgb&fm=jpg&q=85)`,
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        />
        <div className="absolute inset-0 hero-gradient z-10" />
        
        <div className="relative z-20 max-w-7xl mx-auto px-4 md:px-8 pt-12">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl"
          >
            <h1 className="text-4xl md:text-6xl font-bold text-slate-100 mb-4 tracking-tight">
              Dengue Surveillance<br />
              <span className="text-sky-400">Quezon City</span>
            </h1>
            <p className="text-lg text-slate-300 mb-8 max-w-xl">
              Real-time dengue monitoring, AI-powered forecasting, and 
              barangay-level analytics to protect our community.
            </p>
            
            <div className="flex flex-wrap gap-4">
              <Link 
                to="/map"
                data-testid="view-map-btn"
                className="flex items-center gap-2 px-6 py-3 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold rounded-lg shadow-[0_0_20px_rgba(14,165,233,0.3)] hover:shadow-[0_0_30px_rgba(14,165,233,0.5)] transition-all"
              >
                <MapPin size={20} />
                View Map
              </Link>
              <Link
                to="/forecast"
                data-testid="see-forecast-btn"
                className="flex items-center gap-2 px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 rounded-lg transition-all"
              >
                <Calendar size={20} />
                See Forecast
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Alert Banner */}
      {prediction?.risk_level && ['high', 'critical'].includes(prediction.risk_level) && (
        <div className="max-w-7xl mx-auto px-4 md:px-8 -mt-4 mb-8 relative z-30">
          <AlertBanner 
            message={`${prediction.risk_level.toUpperCase()} RISK: ${prediction.ai_analysis}`}
            type="warning"
          />
        </div>
      )}

      {/* Stats Section */}
      <motion.section 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="max-w-7xl mx-auto px-4 md:px-8 py-8"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <motion.div variants={itemVariants}>
            <StatCard 
              title="Total Cases" 
              value={stats?.total_cases || 0}
              icon="cases"
              type="cases"
              trend="up"
              trendValue="+12% this week"
            />
          </motion.div>
          <motion.div variants={itemVariants}>
            <StatCard 
              title="Active Cases" 
              value={stats?.active_cases || 0}
              icon="active"
              type="active"
            />
          </motion.div>
          <motion.div variants={itemVariants}>
            <StatCard 
              title="Deaths" 
              value={stats?.total_deaths || 0}
              icon="deaths"
              type="deaths"
            />
          </motion.div>
          <motion.div variants={itemVariants}>
            <StatCard 
              title="Recoveries" 
              value={stats?.total_recoveries || 0}
              icon="recoveries"
              type="recoveries"
              trend="up"
              trendValue="+8% this week"
            />
          </motion.div>
        </div>
      </motion.section>

      {/* Main Content Grid */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Map Preview */}
          <div className="lg:col-span-2">
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-slate-100">
                  Case Distribution
                </h2>
                <Link 
                  to="/map" 
                  className="flex items-center gap-1 text-sky-400 hover:text-sky-300 text-sm"
                >
                  Full Map <ArrowRight size={16} />
                </Link>
              </div>
              <div className="h-[400px]">
                <DengueMap markers={mapData} />
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Weather Widget */}
            <WeatherWidget data={weather} />

            {/* AI Prediction Card */}
            <div 
              data-testid="prediction-card"
              className="bg-slate-900/80 border border-slate-800 rounded-xl p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Brain className="text-sky-400" size={20} />
                  <h3 className="text-slate-100 font-semibold">AI Forecast</h3>
                </div>
                <button
                  onClick={generatePrediction}
                  disabled={predicting}
                  data-testid="generate-prediction-btn"
                  className="p-2 text-slate-400 hover:text-sky-400 hover:bg-slate-800 rounded-lg transition-all disabled:opacity-50"
                >
                  <RefreshCw size={16} className={predicting ? 'animate-spin' : ''} />
                </button>
              </div>

              {prediction ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Risk Level</span>
                    <RiskBadge level={prediction.risk_level} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Predicted Cases (7d)</span>
                    <span className="text-slate-100 font-semibold">{prediction.predicted_cases}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Confidence</span>
                    <span className="text-sky-400 font-semibold">
                      {Math.round(prediction.confidence * 100)}%
                    </span>
                  </div>
                  <p className="text-slate-400 text-sm mt-4 pt-4 border-t border-slate-800">
                    {prediction.ai_analysis}
                  </p>
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-slate-400 mb-4">No prediction yet</p>
                  <button
                    onClick={generatePrediction}
                    disabled={predicting}
                    className="px-4 py-2 bg-sky-500/10 text-sky-400 rounded-lg hover:bg-sky-500/20 transition-all disabled:opacity-50"
                  >
                    {predicting ? 'Generating...' : 'Generate Prediction'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Trends & Charts Section */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Trend Chart */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-slate-100">
                30-Day Trend
              </h2>
              <Link 
                to="/trends" 
                className="flex items-center gap-1 text-sky-400 hover:text-sky-300 text-sm"
              >
                View Details <ArrowRight size={16} />
              </Link>
            </div>
            <TrendChart data={trends} />
          </div>

          {/* District Chart */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
            <h2 className="text-xl font-semibold text-slate-100 mb-6">
              Cases by District
            </h2>
            <DistrictBarChart data={districts} />
          </div>
        </div>
      </section>

      {/* Weather Forecast Row */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
          <h2 className="text-xl font-semibold text-slate-100 mb-6">
            7-Day Weather Forecast
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
            {forecast.map((day, index) => (
              <WeatherForecastCard key={index} forecast={day} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
