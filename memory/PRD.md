# Quezon City Dengue Forecasting System - PRD

## Original Problem Statement
Build a forecasting system for dengue in Quezon City district using online data.

## User Choices
- **Data Source**: Philippine DOH dengue surveillance data
- **Forecasting Model**: Time-series forecasting
- **Features**: Interactive dashboard, district-level breakdown, weather correlation, alerts, AI insights
- **AI Integration**: GPT-5.2 via Emergent LLM Key
- **Authentication**: None (public dashboard)

## Core Requirements (Static)
1. Real-time dengue case monitoring dashboard
2. 6-district breakdown for Quezon City
3. Time-series forecasting with risk levels
4. Weather correlation analysis (temp, rainfall, humidity)
5. AI-powered insights and recommendations
6. Alert system for outbreak detection
7. Mobile-responsive design

## User Personas
- **Public Health Officials**: Monitor outbreaks, plan interventions
- **Researchers**: Analyze trends, correlations
- **General Public**: Stay informed about dengue situation

## Architecture
- **Frontend**: React 19 + Tailwind CSS + Shadcn/UI + Recharts
- **Backend**: FastAPI + Motor (MongoDB async driver)
- **Database**: MongoDB
- **AI**: OpenAI GPT-5.2 via Emergent LLM Key

## What's Been Implemented (Feb 20, 2026)

### Backend APIs
- `/api/districts` - Get all 6 QC districts with barangays
- `/api/dengue/weekly` - Weekly dengue case data (52 weeks)
- `/api/dengue/summary` - Summary statistics (total cases, deaths, hotspots, trends)
- `/api/dengue/district/{id}` - District-specific data with weekly breakdown
- `/api/weather/weekly` - Weekly weather data
- `/api/weather/correlation` - Correlation analysis between weather and cases
- `/api/forecast` - Time-series forecasting (up to 12 weeks)
- `/api/alerts` - Active alerts and notifications
- `/api/ai/insights` - GPT-5.2 powered analysis
- `/api/barangay-hotspots` - Barangay-level hotspot data

### Frontend Pages
1. **Dashboard** - Overview stats, weekly trends chart, forecast preview, hotspots, alerts
2. **District Analysis** - 6-district comparison, district detail with charts, barangay hotspots
3. **Forecasting** - Historical vs forecast chart, risk levels, weekly details table
4. **Weather Correlation** - Correlation cards, combined trends chart, insights
5. **AI Insights** - Query-based AI analysis with suggested questions
6. **Alerts** - Priority-based alerts, filter system, prevention guidelines

### Data Model
- Simulated DOH data based on actual 2025 QC statistics (~10,740 cases, 46 deaths)
- 6 districts with realistic distribution (District 2 highest)
- Weather data following Philippine seasonal patterns
- Realistic correlations (rainfall: 73.8%, humidity: 74.3%)

## Prioritized Backlog

### P0 (Critical) - COMPLETED
- [x] Dashboard with key metrics
- [x] District-level breakdown
- [x] Time-series forecasting
- [x] Weather correlation analysis
- [x] AI-powered insights
- [x] Alert system

### P1 (High Priority) - Future
- [ ] Real DOH API integration (when available)
- [ ] Real-time weather API (OpenWeatherMap/PAGASA)
- [ ] Historical data persistence in MongoDB
- [ ] User preferences/settings

### P2 (Medium Priority) - Future
- [ ] Export reports (PDF/CSV)
- [ ] Email/SMS notifications for alerts
- [ ] Comparison with previous years
- [ ] Interactive map with Leaflet

### P3 (Nice to Have) - Future
- [ ] Multi-language support (Filipino)
- [ ] Dark mode
- [ ] Share functionality for insights
- [ ] Mobile app version

## Next Tasks
1. Integrate real PAGASA/OpenWeatherMap API for live weather data
2. Add interactive map with district/barangay markers
3. Implement report export functionality
4. Add email subscription for weekly reports
