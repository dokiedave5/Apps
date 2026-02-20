import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { StatCard } from '@/components/ui/StatCard';
import { cn, formatDate, formatNumber } from '@/lib/utils';
import { 
  Plus, 
  Pencil, 
  Trash2, 
  X, 
  Save,
  Users,
  FileText,
  Settings,
  ChevronDown,
  Search
} from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export function AdminPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('cases');
  const [cases, setCases] = useState([]);
  const [districts, setDistricts] = useState({});
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCase, setEditingCase] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [casesRes, districtsRes, statsRes] = await Promise.all([
        fetch(`${API_URL}/api/cases`),
        fetch(`${API_URL}/api/districts`),
        fetch(`${API_URL}/api/statistics`)
      ]);

      const [casesData, districtsData, statsData] = await Promise.all([
        casesRes.json(),
        districtsRes.json(),
        statsRes.json()
      ]);

      setCases(casesData);
      setDistricts(districtsData);
      setStats(statsData);
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  };

  const seedData = async () => {
    try {
      const res = await fetch(`${API_URL}/api/seed-data`, { method: 'POST' });
      const data = await res.json();
      alert(data.message);
      fetchData();
    } catch (err) {
      console.error('Failed to seed data:', err);
    }
  };

  const filteredCases = cases.filter(c => 
    c.barangay?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.district?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const tabs = [
    { id: 'cases', label: 'Cases', icon: FileText },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  return (
    <div className="min-h-screen bg-slate-950 pt-20">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-100 mb-2">
              Admin Dashboard
            </h1>
            <p className="text-slate-400">
              Manage dengue case records and system settings
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            {user?.picture && (
              <img 
                src={user.picture} 
                alt={user.name}
                className="w-10 h-10 rounded-full border border-slate-700"
              />
            )}
            <div>
              <p className="text-slate-200 font-medium">{user?.name}</p>
              <p className="text-slate-400 text-sm">{user?.email}</p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard 
            title="Total Cases" 
            value={stats?.total_cases || 0}
            icon="cases"
            type="cases"
          />
          <StatCard 
            title="Active Cases" 
            value={stats?.active_cases || 0}
            icon="active"
            type="active"
          />
          <StatCard 
            title="Deaths" 
            value={stats?.total_deaths || 0}
            icon="deaths"
            type="deaths"
          />
          <StatCard 
            title="Recoveries" 
            value={stats?.total_recoveries || 0}
            icon="recoveries"
            type="recoveries"
          />
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 mb-6 border-b border-slate-800 pb-4">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                data-testid={`tab-${tab.id}`}
                className={cn(
                  'flex items-center gap-2 px-4 py-2 rounded-lg transition-all',
                  activeTab === tab.id
                    ? 'bg-sky-500/10 text-sky-400'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                )}
              >
                <Icon size={18} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Cases Tab */}
        {activeTab === 'cases' && (
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden">
            {/* Toolbar */}
            <div className="p-4 border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  type="text"
                  placeholder="Search barangay or district..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  data-testid="search-input"
                  className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-200 placeholder-slate-500 focus:border-sky-500 focus:outline-none"
                />
              </div>
              
              <div className="flex items-center gap-3">
                <button
                  onClick={seedData}
                  data-testid="seed-data-btn"
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-all"
                >
                  Seed Sample Data
                </button>
                <button
                  onClick={() => { setEditingCase(null); setShowModal(true); }}
                  data-testid="add-case-btn"
                  className="flex items-center gap-2 px-4 py-2 bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold rounded-lg transition-all"
                >
                  <Plus size={18} />
                  Add Case
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full" data-testid="cases-table">
                <thead className="bg-slate-800/50">
                  <tr>
                    <th className="text-left text-slate-400 text-sm font-medium px-6 py-4">Location</th>
                    <th className="text-right text-slate-400 text-sm font-medium px-6 py-4">Cases</th>
                    <th className="text-right text-slate-400 text-sm font-medium px-6 py-4">Deaths</th>
                    <th className="text-right text-slate-400 text-sm font-medium px-6 py-4">Recoveries</th>
                    <th className="text-left text-slate-400 text-sm font-medium px-6 py-4">Date</th>
                    <th className="text-right text-slate-400 text-sm font-medium px-6 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {filteredCases.length > 0 ? (
                    filteredCases.slice(0, 50).map((caseItem) => (
                      <tr 
                        key={caseItem.id}
                        className="hover:bg-slate-800/30 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <div>
                            <p className="text-slate-200 font-medium">{caseItem.barangay}</p>
                            <p className="text-slate-400 text-sm">{caseItem.district}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right text-red-400 font-semibold">
                          {caseItem.cases}
                        </td>
                        <td className="px-6 py-4 text-right text-slate-300">
                          {caseItem.deaths}
                        </td>
                        <td className="px-6 py-4 text-right text-emerald-400">
                          {caseItem.recoveries}
                        </td>
                        <td className="px-6 py-4 text-slate-300">
                          {formatDate(caseItem.date)}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => { setEditingCase(caseItem); setShowModal(true); }}
                              className="p-2 text-slate-400 hover:text-sky-400 hover:bg-slate-800 rounded-lg transition-all"
                            >
                              <Pencil size={16} />
                            </button>
                            <button
                              className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-lg transition-all"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                        No cases found. Click "Seed Sample Data" to add demo data.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-8 text-center">
            <Users className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <h3 className="text-slate-200 font-semibold mb-2">User Management</h3>
            <p className="text-slate-400">
              User management features coming soon.
            </p>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-8 text-center">
            <Settings className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <h3 className="text-slate-200 font-semibold mb-2">System Settings</h3>
            <p className="text-slate-400">
              System configuration options coming soon.
            </p>
          </div>
        )}

        {/* Case Modal */}
        {showModal && (
          <CaseModal 
            caseData={editingCase}
            districts={districts}
            onClose={() => { setShowModal(false); setEditingCase(null); }}
            onSave={() => { fetchData(); setShowModal(false); setEditingCase(null); }}
          />
        )}
      </div>
    </div>
  );
}

function CaseModal({ caseData, districts, onClose, onSave }) {
  const [formData, setFormData] = useState({
    district: caseData?.district || 'District 1',
    barangay: caseData?.barangay || '',
    cases: caseData?.cases || 0,
    deaths: caseData?.deaths || 0,
    recoveries: caseData?.recoveries || 0,
    date: caseData?.date?.split('T')[0] || new Date().toISOString().split('T')[0],
    latitude: caseData?.latitude || 14.6760,
    longitude: caseData?.longitude || 121.0437
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const url = caseData 
        ? `${API_URL}/api/admin/cases/${caseData.id}`
        : `${API_URL}/api/admin/cases`;
      
      const res = await fetch(url, {
        method: caseData ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        onSave();
      } else {
        alert('Failed to save case');
      }
    } catch (err) {
      console.error('Failed to save:', err);
    } finally {
      setSaving(false);
    }
  };

  const barangays = districts[formData.district]?.barangays || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-100">
            {caseData ? 'Edit Case' : 'Add New Case'}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 text-sm mb-2">District</label>
              <select
                value={formData.district}
                onChange={(e) => setFormData({ ...formData, district: e.target.value, barangay: '' })}
                data-testid="district-select"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-slate-200 focus:border-sky-500 focus:outline-none"
              >
                {Object.keys(districts).map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-slate-400 text-sm mb-2">Barangay</label>
              <select
                value={formData.barangay}
                onChange={(e) => setFormData({ ...formData, barangay: e.target.value })}
                data-testid="barangay-select"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-slate-200 focus:border-sky-500 focus:outline-none"
              >
                <option value="">Select barangay</option>
                {barangays.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-slate-400 text-sm mb-2">Cases</label>
              <input
                type="number"
                value={formData.cases}
                onChange={(e) => setFormData({ ...formData, cases: parseInt(e.target.value) || 0 })}
                data-testid="cases-input"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-slate-200 focus:border-sky-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-slate-400 text-sm mb-2">Deaths</label>
              <input
                type="number"
                value={formData.deaths}
                onChange={(e) => setFormData({ ...formData, deaths: parseInt(e.target.value) || 0 })}
                data-testid="deaths-input"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-slate-200 focus:border-sky-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-slate-400 text-sm mb-2">Recoveries</label>
              <input
                type="number"
                value={formData.recoveries}
                onChange={(e) => setFormData({ ...formData, recoveries: parseInt(e.target.value) || 0 })}
                data-testid="recoveries-input"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-slate-200 focus:border-sky-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-400 text-sm mb-2">Date</label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              data-testid="date-input"
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-slate-200 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 text-sm mb-2">Latitude</label>
              <input
                type="number"
                step="0.0001"
                value={formData.latitude}
                onChange={(e) => setFormData({ ...formData, latitude: parseFloat(e.target.value) })}
                data-testid="latitude-input"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-slate-200 focus:border-sky-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-slate-400 text-sm mb-2">Longitude</label>
              <input
                type="number"
                step="0.0001"
                value={formData.longitude}
                onChange={(e) => setFormData({ ...formData, longitude: parseFloat(e.target.value) })}
                data-testid="longitude-input"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-slate-200 focus:border-sky-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-slate-400 hover:text-slate-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || !formData.barangay}
              data-testid="save-case-btn"
              className="flex items-center gap-2 px-6 py-2 bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold rounded-lg transition-all disabled:opacity-50"
            >
              <Save size={18} />
              {saving ? 'Saving...' : 'Save Case'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
