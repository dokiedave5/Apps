import React, { useState, useEffect } from 'react';
import { WeatherWidget, WeatherForecastCard } from '@/components/ui/WeatherWidget';
import { RiskBadge } from '@/components/ui/StatCard';
import { cn, getRiskColor, formatDate } from '@/lib/utils';
import { 
  Brain, 
  RefreshCw, 
  AlertTriangle, 
  Shield, 
  Droplets,
  ThermometerSun,
  CloudRain,
  CheckCircle2,
  Clock
} from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export function ForecastPage() {
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [latestPrediction, setLatestPrediction] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [weatherRes, forecastRes, predRes] = await Promise.all([
        fetch(`${API_URL}/api/weather/current`),
        fetch(`${API_URL}/api/weather/forecast`),
        fetch(`${API_URL}/api/predictions`)
      ]);

      const [weatherData, forecastData, predData] = await Promise.all([
        weatherRes.json(),
        forecastRes.json(),
        predRes.json()
      ]);

      setWeather(weatherData);
      setForecast(forecastData);
      setPredictions(predData);
      if (predData.length > 0) {
        setLatestPrediction(predData[0]);
      }
    } catch (err) {
      console.error('Failed to fetch forecast data:', err);
    } finally {
      setLoading(false);
    }
  };

  const generatePrediction = async () => {
    setGenerating(true);
    try {
      const res = await fetch(`${API_URL}/api/predictions/generate`, {
        method: 'POST',
        credentials: 'include'
      });
      const data = await res.json();
      setLatestPrediction(data);
      setPredictions([data, ...predictions.slice(0, 9)]);
    } catch (err) {
      console.error('Failed to generate prediction:', err);
    } finally {
      setGenerating(false);
    }
  };

  const getRiskInfo = (level) => {
    switch (level?.toLowerCase()) {
      case 'critical':
        return {
          icon: AlertTriangle,
          message: 'Outbreak conditions likely. Take maximum precautions.',
          recommendations: [
            'Avoid outdoor activities during dawn/dusk',
            'Ensure all water containers are covered or emptied',
            'Use mosquito nets while sleeping',
            'Seek immediate medical attention for fever symptoms'
          ]
        };
      case 'high':
        return {
          icon: AlertTriangle,
          message: 'Elevated risk of dengue transmission.',
          recommendations: [
            'Apply mosquito repellent regularly',
            'Wear long sleeves and pants outdoors',
            'Check for stagnant water weekly',
            'Monitor family members for symptoms'
          ]
        };
      case 'moderate':
        return {
          icon: Shield,
          message: 'Moderate risk. Maintain preventive measures.',
          recommendations: [
            'Continue regular anti-mosquito practices',
            'Keep surroundings clean and dry',
            'Use screens on windows and doors',
            'Stay informed about local case reports'
          ]
        };
      default:
        return {
          icon: CheckCircle2,
          message: 'Low risk. Continue standard precautions.',
          recommendations: [
            'Maintain clean surroundings',
            'Dispose of trash properly',
            'Check for potential breeding sites monthly',
            'Stay updated on health advisories'
          ]
        };
    }
  };

  const riskInfo = getRiskInfo(latestPrediction?.risk_level);
  const RiskIcon = riskInfo.icon;

  return (
    <div className="min-h-screen bg-slate-950 pt-20">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-100 mb-2">
            Dengue Forecast
          </h1>
          <p className="text-slate-400">
            AI-powered dengue risk predictions based on weather patterns and case data
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Latest Prediction Card */}
            <div 
              data-testid="latest-prediction"
              className="bg-slate-900/80 border border-slate-800 rounded-xl overflow-hidden"
            >
              {/* Header */}
              <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-6 border-b border-slate-800">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-xl bg-sky-500/10">
                      <Brain className="text-sky-400" size={24} />
                    </div>
                    <div>
                      <h2 className="text-xl font-semibold text-slate-100">
                        AI Risk Assessment
                      </h2>
                      <p className="text-slate-400 text-sm">
                        {latestPrediction 
                          ? `Last updated: ${formatDate(latestPrediction.date)}`
                          : 'No prediction available'
                        }
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={generatePrediction}
                    disabled={generating}
                    data-testid="refresh-prediction-btn"
                    className={cn(
                      'flex items-center gap-2 px-4 py-2 rounded-lg transition-all',
                      'bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold',
                      'disabled:opacity-50 disabled:cursor-not-allowed'
                    )}
                  >
                    <RefreshCw size={16} className={generating ? 'animate-spin' : ''} />
                    {generating ? 'Analyzing...' : 'Refresh'}
                  </button>
                </div>
              </div>

              {/* Content */}
              {latestPrediction ? (
                <div className="p-6">
                  {/* Risk Level Display */}
                  <div className="flex flex-col md:flex-row items-start md:items-center gap-6 mb-8">
                    <div 
                      className={cn(
                        'flex items-center gap-4 p-6 rounded-xl border flex-1',
                        getRiskColor(latestPrediction.risk_level).bg,
                        getRiskColor(latestPrediction.risk_level).border
                      )}
                    >
                      <RiskIcon 
                        size={40} 
                        className={getRiskColor(latestPrediction.risk_level).text}
                      />
                      <div>
                        <p className="text-slate-400 text-sm mb-1">Current Risk Level</p>
                        <p className={cn(
                          'text-3xl font-bold capitalize',
                          getRiskColor(latestPrediction.risk_level).text
                        )}>
                          {latestPrediction.risk_level}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 flex-1">
                      <div className="bg-slate-800/50 rounded-lg p-4 text-center">
                        <p className="text-slate-400 text-sm mb-1">Predicted Cases</p>
                        <p className="text-2xl font-bold text-red-400">
                          {latestPrediction.predicted_cases}
                        </p>
                        <p className="text-slate-500 text-xs">next 7 days</p>
                      </div>
                      <div className="bg-slate-800/50 rounded-lg p-4 text-center">
                        <p className="text-slate-400 text-sm mb-1">Confidence</p>
                        <p className="text-2xl font-bold text-sky-400">
                          {Math.round(latestPrediction.confidence * 100)}%
                        </p>
                        <p className="text-slate-500 text-xs">model accuracy</p>
                      </div>
                    </div>
                  </div>

                  {/* Analysis */}
                  <div className="mb-8">
                    <h3 className="text-slate-200 font-semibold mb-3">Analysis</h3>
                    <p className="text-slate-300 leading-relaxed">
                      {latestPrediction.ai_analysis}
                    </p>
                  </div>

                  {/* Key Factors */}
                  <div className="mb-8">
                    <h3 className="text-slate-200 font-semibold mb-3">Key Factors</h3>
                    <div className="flex flex-wrap gap-2">
                      {latestPrediction.factors?.map((factor, index) => (
                        <span 
                          key={index}
                          className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded-full text-sm"
                        >
                          {factor}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Recommendations */}
                  <div>
                    <h3 className="text-slate-200 font-semibold mb-3">Recommendations</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {(latestPrediction.recommendations || riskInfo.recommendations).map((rec, index) => (
                        <div 
                          key={index}
                          className="flex items-start gap-3 p-3 bg-slate-800/30 rounded-lg"
                        >
                          <CheckCircle2 size={18} className="text-emerald-400 mt-0.5 flex-shrink-0" />
                          <span className="text-slate-300 text-sm">{rec}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-12 text-center">
                  <Brain className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                  <h3 className="text-slate-200 font-semibold mb-2">No Prediction Yet</h3>
                  <p className="text-slate-400 mb-6">
                    Generate an AI-powered dengue risk assessment based on current conditions.
                  </p>
                  <button
                    onClick={generatePrediction}
                    disabled={generating}
                    className="px-6 py-3 bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold rounded-lg transition-all"
                  >
                    {generating ? 'Analyzing...' : 'Generate Prediction'}
                  </button>
                </div>
              )}
            </div>

            {/* Weather Forecast */}
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
              <h2 className="text-xl font-semibold text-slate-100 mb-6">
                7-Day Weather Outlook
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
                {forecast.map((day, index) => (
                  <WeatherForecastCard key={index} forecast={day} />
                ))}
              </div>
              
              {/* Weather Impact Info */}
              <div className="mt-6 pt-6 border-t border-slate-800">
                <h3 className="text-slate-200 font-medium mb-4">Weather Impact on Dengue</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="flex items-start gap-3">
                    <ThermometerSun className="text-amber-400 mt-1" size={20} />
                    <div>
                      <p className="text-slate-200 text-sm font-medium">Temperature</p>
                      <p className="text-slate-400 text-xs">
                        25-35°C is optimal for mosquito breeding
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Droplets className="text-sky-400 mt-1" size={20} />
                    <div>
                      <p className="text-slate-200 text-sm font-medium">Humidity</p>
                      <p className="text-slate-400 text-xs">
                        High humidity (&gt;80%) increases mosquito survival
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <CloudRain className="text-blue-400 mt-1" size={20} />
                    <div>
                      <p className="text-slate-200 text-sm font-medium">Rainfall</p>
                      <p className="text-slate-400 text-xs">
                        Creates stagnant water breeding grounds
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Current Weather */}
            <WeatherWidget data={weather} />

            {/* Prediction History */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
              <h3 className="text-slate-100 font-semibold mb-4">Prediction History</h3>
              <div className="space-y-3 max-h-[400px] overflow-y-auto">
                {predictions.length > 0 ? (
                  predictions.map((pred, index) => (
                    <div 
                      key={pred.id || index}
                      className={cn(
                        'p-3 rounded-lg border transition-all cursor-pointer',
                        index === 0 
                          ? 'bg-sky-500/10 border-sky-500/30'
                          : 'bg-slate-800/50 border-transparent hover:border-slate-700'
                      )}
                      onClick={() => setLatestPrediction(pred)}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <RiskBadge level={pred.risk_level} className="text-xs py-0.5 px-2" />
                        <span className="text-slate-500 text-xs">
                          {Math.round(pred.confidence * 100)}%
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-400 text-xs">
                        <Clock size={12} />
                        {formatDate(pred.date)}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-slate-400 text-sm text-center py-4">
                    No predictions yet
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
