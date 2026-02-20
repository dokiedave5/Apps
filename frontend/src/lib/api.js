import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API_BASE = `${BACKEND_URL}/api`;

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    "Content-Type": "application/json",
  },
});

// API functions
export const fetchDistricts = async () => {
  const response = await api.get("/districts");
  return response.data;
};

export const fetchWeeklyDengueData = async (limit = 52) => {
  const response = await api.get(`/dengue/weekly?limit=${limit}`);
  return response.data;
};

export const fetchDengueSummary = async () => {
  const response = await api.get("/dengue/summary");
  return response.data;
};

export const fetchDistrictData = async (districtId) => {
  const response = await api.get(`/dengue/district/${districtId}`);
  return response.data;
};

export const fetchWeeklyWeatherData = async (limit = 52) => {
  const response = await api.get(`/weather/weekly?limit=${limit}`);
  return response.data;
};

export const fetchWeatherCorrelation = async () => {
  const response = await api.get("/weather/correlation");
  return response.data;
};

export const fetchForecast = async (weeksAhead = 8) => {
  const response = await api.get(`/forecast?weeks_ahead=${weeksAhead}`);
  return response.data;
};

export const fetchAlerts = async () => {
  const response = await api.get("/alerts");
  return response.data;
};

export const fetchAIInsights = async (query = null) => {
  const response = await api.post("/ai/insights", { query });
  return response.data;
};

export const fetchBarangayHotspots = async () => {
  const response = await api.get("/barangay-hotspots");
  return response.data;
};

export default api;
