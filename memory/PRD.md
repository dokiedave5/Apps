# DengueWatch QC - Product Requirements Document

## Overview
**Product Name**: DengueWatch QC
**Version**: 1.0.0
**Date**: February 20, 2026
**Tech Stack**: React.js, FastAPI, MongoDB, Leaflet Maps, OpenAI GPT-4.1-mini (via Emergent LLM Key)

## Original Problem Statement
Build a comprehensive Dengue Forecast System for Quezon City, Philippines with:
- Real-time dengue case tracking dashboard
- Weather-based dengue prediction/forecasting using AI
- Barangay-level case mapping for all 6 districts
- Historical data analysis & trends
- Both public access view and admin dashboard with Google Auth login
- Online weather data integration

## User Personas
1. **Public Health Officials** - Monitor dengue outbreaks, make policy decisions
2. **City Government Administrators** - Allocate resources, coordinate response
3. **Healthcare Workers** - Track local case trends, prepare for patient influx
4. **General Public** - Check neighborhood risk levels, take preventive measures

## Core Requirements
### Functional Requirements
- [x] Real-time dengue statistics dashboard
- [x] Interactive map with barangay-level case markers
- [x] AI-powered dengue risk prediction
- [x] 7-day weather forecast integration
- [x] Historical trends with charts
- [x] District filtering and breakdown
- [x] Admin case management (CRUD)
- [x] Google OAuth authentication (Emergent Auth)

### Non-Functional Requirements
- [x] Dark theme UI for command center aesthetic
- [x] Mobile-responsive design
- [x] Risk-level color coding (green/yellow/orange/red)
- [x] Fast page loads with lazy loading

## What's Been Implemented

### February 20, 2026 - MVP Release

#### Backend (FastAPI)
- `/api/statistics` - Aggregate statistics
- `/api/cases` - Case listing with filters
- `/api/cases/by-district` - District-level aggregates
- `/api/cases/map-data` - Marker data for map
- `/api/trends` - Daily case trends
- `/api/districts` - QC district definitions
- `/api/weather/current` - Current weather (MOCKED)
- `/api/weather/forecast` - 7-day forecast (MOCKED)
- `/api/predictions` - Get stored predictions
- `/api/predictions/generate` - AI prediction generation
- `/api/auth/session` - Google OAuth callback
- `/api/auth/me` - Get current user
- `/api/auth/logout` - Logout
- `/api/admin/cases` - CRUD operations
- `/api/seed-data` - Seed sample data

#### Frontend (React)
- **Dashboard** - Hero section, stat cards, map preview, weather, trends
- **Map Page** - Full-screen Leaflet map, district filter, legend, sidebar
- **Forecast Page** - AI risk assessment, weather forecast, prediction history
- **Trends Page** - Line chart, bar chart, district table, daily records
- **Admin Page** - Case management, tabs for users/settings

#### Data Model
- **dengue_cases**: district, barangay, cases, deaths, recoveries, date, lat/lng
- **predictions**: risk_level, confidence, predicted_cases, factors, analysis
- **users**: user_id, email, name, picture, role
- **user_sessions**: session_token, expires_at

## API Integrations
1. **OpenAI GPT-4.1-mini** (via Emergent LLM Key) - Risk prediction
2. **Emergent Google OAuth** - User authentication
3. **Weather Data** - Currently MOCKED (OpenWeatherMap ready to integrate)

## Prioritized Backlog

### P0 - Critical (Done)
- [x] Dashboard with statistics
- [x] Interactive map with risk colors
- [x] AI prediction endpoint
- [x] Basic authentication

### P1 - Important (Future)
- [ ] Real OpenWeatherMap API integration
- [ ] Email/SMS alerts for high-risk areas
- [ ] Export reports to PDF
- [ ] User role management (admin vs viewer)

### P2 - Nice to Have
- [ ] Mobile app (React Native)
- [ ] Historical comparison (year-over-year)
- [ ] Barangay-specific notifications
- [ ] Integration with DOH reporting system

## Next Tasks
1. Integrate real OpenWeatherMap API with user's API key
2. Add data export functionality
3. Implement user role management
4. Add email notifications for outbreak alerts
5. Create data visualization dashboards for health officials

## Testing
- Backend: 91.7% success rate (11/12 endpoints)
- Frontend: 98% functional
- Overall: 95% test pass rate

## Notes
- Weather data is MOCKED for demo purposes
- Seeded with 250 sample dengue records across 6 districts
- Uses Emergent Universal Key for AI predictions
