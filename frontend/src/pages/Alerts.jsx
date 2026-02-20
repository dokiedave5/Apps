import React, { useEffect, useState } from "react";
import { Bell, AlertTriangle, Info, CheckCircle, Clock, Filter } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue 
} from "@/components/ui/select";
import { fetchAlerts } from "@/lib/api";
import { toast } from "sonner";

const getAlertIcon = (type) => {
  switch (type) {
    case 'outbreak': return <AlertTriangle className="w-5 h-5" />;
    case 'warning': return <Bell className="w-5 h-5" />;
    case 'info': return <Info className="w-5 h-5" />;
    default: return <Bell className="w-5 h-5" />;
  }
};

const getAlertStyles = (severity) => {
  switch (severity) {
    case 'high':
      return {
        bg: 'bg-red-50',
        border: 'border-red-200',
        icon: 'bg-red-100 text-red-600',
        text: 'text-red-800',
        badge: 'bg-red-600'
      };
    case 'medium':
      return {
        bg: 'bg-amber-50',
        border: 'border-amber-200',
        icon: 'bg-amber-100 text-amber-600',
        text: 'text-amber-800',
        badge: 'bg-amber-500'
      };
    default:
      return {
        bg: 'bg-blue-50',
        border: 'border-blue-200',
        icon: 'bg-blue-100 text-blue-600',
        text: 'text-blue-800',
        badge: 'bg-blue-500'
      };
  }
};

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [filteredAlerts, setFilteredAlerts] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await fetchAlerts();
        setAlerts(data);
        setFilteredAlerts(data);
      } catch (error) {
        toast.error("Failed to load alerts");
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  useEffect(() => {
    if (filter === 'all') {
      setFilteredAlerts(alerts);
    } else {
      setFilteredAlerts(alerts.filter(a => a.severity === filter));
    }
  }, [filter, alerts]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="spinner" data-testid="loading-spinner"></div>
      </div>
    );
  }

  const alertCounts = {
    high: alerts.filter(a => a.severity === 'high').length,
    medium: alerts.filter(a => a.severity === 'medium').length,
    low: alerts.filter(a => a.severity === 'low').length
  };

  return (
    <div className="p-6 md:p-8 animate-fade-in" data-testid="alerts-page">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-heading text-3xl font-bold text-slate-900">
          Alerts & Notifications
        </h1>
        <p className="text-slate-500 mt-1">
          Active alerts and health advisories for Quezon City
        </p>
      </div>

      {/* Alert Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <Card className="card-hover border-l-4 border-l-red-500" data-testid="high-alerts-count">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">High Priority</p>
                <p className="font-heading text-2xl font-bold text-slate-900">{alertCounts.high}</p>
              </div>
              <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover border-l-4 border-l-amber-500" data-testid="medium-alerts-count">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Medium Priority</p>
                <p className="font-heading text-2xl font-bold text-slate-900">{alertCounts.medium}</p>
              </div>
              <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                <Bell className="w-5 h-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover border-l-4 border-l-blue-500" data-testid="low-alerts-count">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Advisories</p>
                <p className="font-heading text-2xl font-bold text-slate-900">{alertCounts.low}</p>
              </div>
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Info className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-heading font-semibold text-slate-800">Active Alerts</h2>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <Select value={filter} onValueChange={setFilter} data-testid="alert-filter">
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Filter by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Alerts</SelectItem>
              <SelectItem value="high">High Priority</SelectItem>
              <SelectItem value="medium">Medium Priority</SelectItem>
              <SelectItem value="low">Low Priority</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Alerts List */}
      <div className="space-y-4" data-testid="alerts-list">
        {filteredAlerts.length === 0 ? (
          <Card className="p-8 text-center">
            <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
            <h3 className="font-heading font-semibold text-slate-700">No Active Alerts</h3>
            <p className="text-slate-500 mt-1">All clear! There are no alerts matching your filter.</p>
          </Card>
        ) : (
          filteredAlerts.map((alert, idx) => {
            const styles = getAlertStyles(alert.severity);
            
            return (
              <Card 
                key={idx} 
                className={`${styles.bg} ${styles.border} border`}
                data-testid={`alert-item-${idx}`}
              >
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${styles.icon}`}>
                      {getAlertIcon(alert.type)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className={`font-heading font-semibold ${styles.text}`}>
                            {alert.title}
                          </h3>
                          {alert.district && (
                            <Badge variant="outline" className="mt-1 text-xs">
                              {alert.district}
                            </Badge>
                          )}
                        </div>
                        <Badge className={styles.badge}>
                          {alert.severity.toUpperCase()}
                        </Badge>
                      </div>
                      <p className={`text-sm ${styles.text} opacity-90`}>
                        {alert.message}
                      </p>
                      <div className="flex items-center gap-2 mt-3 text-xs text-slate-500">
                        <Clock className="w-3 h-3" />
                        <span>{new Date(alert.timestamp).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Prevention Tips */}
      <Card className="mt-8 bg-green-50 border-green-200" data-testid="prevention-tips">
        <CardHeader>
          <CardTitle className="font-heading text-lg text-green-800 flex items-center gap-2">
            <CheckCircle className="w-5 h-5" />
            Prevention Guidelines
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <h4 className="font-semibold text-green-800">Eliminate Breeding Sites</h4>
              <ul className="space-y-2 text-sm text-green-700">
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-green-600"></span>
                  Remove standing water from containers, tires, and flower pots
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-green-600"></span>
                  Cover water storage containers tightly
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-green-600"></span>
                  Clean gutters and drainage systems regularly
                </li>
              </ul>
            </div>
            <div className="space-y-3">
              <h4 className="font-semibold text-green-800">Personal Protection</h4>
              <ul className="space-y-2 text-sm text-green-700">
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-green-600"></span>
                  Use mosquito repellent on exposed skin
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-green-600"></span>
                  Wear long-sleeved shirts and long pants
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-green-600"></span>
                  Use mosquito nets while sleeping
                </li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
