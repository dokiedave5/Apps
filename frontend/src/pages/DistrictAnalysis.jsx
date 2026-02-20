import React, { useEffect, useState } from "react";
import { MapPin, Users, TrendingUp, ChevronRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  Legend
} from "recharts";
import { fetchDistricts, fetchDistrictData, fetchDengueSummary, fetchBarangayHotspots } from "@/lib/api";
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

export default function DistrictAnalysis() {
  const [districts, setDistricts] = useState([]);
  const [summary, setSummary] = useState(null);
  const [selectedDistrict, setSelectedDistrict] = useState(null);
  const [districtDetail, setDistrictDetail] = useState(null);
  const [hotspots, setHotspots] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [districtsRes, summaryRes, hotspotsRes] = await Promise.all([
          fetchDistricts(),
          fetchDengueSummary(),
          fetchBarangayHotspots()
        ]);
        setDistricts(districtsRes);
        setSummary(summaryRes);
        setHotspots(hotspotsRes);
      } catch (error) {
        toast.error("Failed to load district data");
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const handleDistrictSelect = async (district) => {
    setSelectedDistrict(district);
    try {
      const data = await fetchDistrictData(district.id);
      setDistrictDetail(data);
    } catch (error) {
      toast.error("Failed to load district details");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="spinner" data-testid="loading-spinner"></div>
      </div>
    );
  }

  const districtChartData = districts.map(d => ({
    name: d.name.replace('District ', 'D'),
    cases: summary?.district_totals?.[d.name]?.cases || 0,
    deaths: summary?.district_totals?.[d.name]?.deaths || 0
  }));

  return (
    <div className="p-6 md:p-8 animate-fade-in" data-testid="district-analysis-page">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-heading text-3xl font-bold text-slate-900">
          District Analysis
        </h1>
        <p className="text-slate-500 mt-1">
          Breakdown of dengue cases across Quezon City's 6 districts
        </p>
      </div>

      {/* District Overview Chart */}
      <Card className="mb-8" data-testid="district-comparison-chart">
        <CardHeader>
          <CardTitle className="font-heading text-lg">Cases by District</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={districtChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis 
                  dataKey="name" 
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  axisLine={{ stroke: '#e2e8f0' }}
                />
                <YAxis 
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  axisLine={{ stroke: '#e2e8f0' }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Bar dataKey="cases" fill="#0284c7" name="Cases" radius={[4, 4, 0, 0]} />
                <Bar dataKey="deaths" fill="#dc2626" name="Deaths" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Districts List */}
        <div className="space-y-3" data-testid="districts-list">
          <h2 className="font-heading font-semibold text-slate-800 mb-4">Select District</h2>
          {districts.map((district) => {
            const cases = summary?.district_totals?.[district.name]?.cases || 0;
            const isSelected = selectedDistrict?.id === district.id;
            const isHighRisk = cases > 1500;
            
            return (
              <button
                key={district.id}
                onClick={() => handleDistrictSelect(district)}
                className={`district-card w-full text-left ${isSelected ? 'active' : ''}`}
                data-testid={`district-card-${district.id}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      isHighRisk ? 'bg-red-100' : 'bg-sky-100'
                    }`}>
                      <MapPin className={`w-5 h-5 ${isHighRisk ? 'text-red-600' : 'text-sky-600'}`} />
                    </div>
                    <div>
                      <p className="font-medium text-slate-800">{district.name}</p>
                      <p className="text-sm text-slate-500">{district.barangays.length} barangays</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-right">
                      <p className="font-heading font-semibold text-slate-900">{cases.toLocaleString()}</p>
                      <Badge variant={isHighRisk ? "destructive" : "secondary"} className="text-xs">
                        {isHighRisk ? 'High' : 'Moderate'}
                      </Badge>
                    </div>
                    <ChevronRight className="w-5 h-5 text-slate-400" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* District Detail */}
        <div className="lg:col-span-2">
          {selectedDistrict && districtDetail ? (
            <Card data-testid="district-detail">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="font-heading text-xl">{selectedDistrict.name}</CardTitle>
                  <Badge variant={districtDetail.total_cases > 1500 ? "destructive" : "secondary"}>
                    {districtDetail.total_cases > 1500 ? 'High Risk' : 'Moderate Risk'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                {/* Stats */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-slate-50 rounded-lg p-4">
                    <p className="text-sm text-slate-500">Total Cases</p>
                    <p className="font-heading text-2xl font-bold text-slate-900">
                      {districtDetail.total_cases.toLocaleString()}
                    </p>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-4">
                    <p className="text-sm text-slate-500">Total Deaths</p>
                    <p className="font-heading text-2xl font-bold text-red-600">
                      {districtDetail.total_deaths}
                    </p>
                  </div>
                </div>

                {/* Weekly Trend */}
                <h3 className="font-heading font-semibold text-slate-800 mb-4">Weekly Trend</h3>
                <div className="h-[250px] mb-6">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={districtDetail.weekly_data.slice(-12)}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis 
                        dataKey="week" 
                        tickFormatter={(val) => `W${val}`}
                        tick={{ fontSize: 12, fill: '#64748b' }}
                      />
                      <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                      <Tooltip content={<CustomTooltip />} />
                      <Line 
                        type="monotone" 
                        dataKey="cases" 
                        stroke="#0284c7" 
                        strokeWidth={2}
                        dot={{ fill: '#0284c7', strokeWidth: 2 }}
                        name="Cases"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                {/* Barangays */}
                <h3 className="font-heading font-semibold text-slate-800 mb-4">Barangays</h3>
                <div className="flex flex-wrap gap-2">
                  {selectedDistrict.barangays.map((brgy, idx) => (
                    <Badge key={idx} variant="outline" className="text-slate-600">
                      {brgy}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="flex items-center justify-center h-[500px]" data-testid="district-placeholder">
              <div className="text-center text-slate-400">
                <MapPin className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Select a district to view details</p>
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* Barangay Hotspots */}
      <Card className="mt-8" data-testid="barangay-hotspots">
        <CardHeader>
          <CardTitle className="font-heading text-lg">Barangay Hotspots</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {hotspots.map((hotspot, idx) => (
              <div key={idx} className="bg-slate-50 rounded-lg p-4 flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                  idx < 3 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                }`}>
                  {idx + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-800 truncate">{hotspot.barangay}</p>
                  <p className="text-xs text-slate-500">{hotspot.district}</p>
                </div>
                <div className="text-right">
                  <p className="font-heading font-semibold text-slate-900">{hotspot.cases}</p>
                  <p className="text-xs text-slate-400">cases</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
