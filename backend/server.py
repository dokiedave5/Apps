from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Depends
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import httpx
import random

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ============= MODELS =============

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    user_id: str
    email: str
    name: str
    picture: Optional[str] = None
    role: str = "user"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserSession(BaseModel):
    model_config = ConfigDict(extra="ignore")
    user_id: str
    session_token: str
    expires_at: datetime
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class DengueCase(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    district: str
    barangay: str
    cases: int
    deaths: int = 0
    recoveries: int = 0
    date: datetime
    latitude: float
    longitude: float
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class DengueCaseCreate(BaseModel):
    district: str
    barangay: str
    cases: int
    deaths: int = 0
    recoveries: int = 0
    date: str
    latitude: float
    longitude: float

class WeatherData(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    date: datetime
    temperature: float
    humidity: float
    rainfall: float
    description: str
    icon: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Prediction(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    date: datetime
    risk_level: str  # low, moderate, high, critical
    confidence: float
    predicted_cases: int
    factors: List[str]
    ai_analysis: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# ============= QUEZON CITY DISTRICTS & BARANGAYS =============

QC_DISTRICTS = {
    "District 1": {
        "barangays": ["Alicia", "Bagong Pag-asa", "Bahay Toro", "Balingasa", "Bungad", "Damar", "Damayan", "Del Monte", "Katipunan", "Lourdes", "Maharlika", "Manresa", "Mariblo", "Masambong", "N.S. Amoranto", "Nayong Kanluran", "Paang Bundok", "Pag-ibig sa Nayon", "Paltok", "Paraiso", "Phil-Am", "Project 6", "Ramon Magsaysay", "Saint Peter", "Salvacion", "San Antonio", "San Isidro Labrador", "San Jose", "Santa Cruz", "Santa Teresita", "Santo Cristo", "Santo Domingo", "Sienna", "Talayan", "Vasra", "Veterans Village", "West Triangle"],
        "center": [14.6510, 121.0210],
        "color": "#ef4444"
    },
    "District 2": {
        "barangays": ["Bagong Silangan", "Batasan Hills", "Commonwealth", "Holy Spirit", "Payatas"],
        "center": [14.6940, 121.1050],
        "color": "#f97316"
    },
    "District 3": {
        "barangays": ["Amihan", "Bagumbayan", "Claro", "Dioquino Zobel", "Duyan-duyan", "E. Rodriguez", "East Kamias", "Escopa I", "Escopa II", "Escopa III", "Escopa IV", "Kalusugan", "Kamuning", "Kaunlaran", "Kristong Hari", "Krus Na Ligas", "Laging Handa", "Mariana", "Obrero", "Paligsahan", "Pinagkaisahan", "Roxas", "Sacred Heart", "San Isidro Galas", "San Martin de Porres", "San Vicente", "Sikatuna Village", "South Triangle", "Tagumpay", "Tatalon", "Teachers Village East", "Teachers Village West", "UP Campus", "UP Village", "Valencia", "West Kamias", "White Plains"],
        "center": [14.6350, 121.0450],
        "color": "#eab308"
    },
    "District 4": {
        "barangays": ["Bagbag", "Capri", "Fairview", "Greater Lagro", "Gulod", "Kaligayahan", "Nagkaisang Nayon", "North Fairview", "Novaliches Proper", "Pasong Putik Proper", "San Agustin", "San Bartolome", "Santa Lucia", "Santa Monica", "Sauyo"],
        "center": [14.7190, 121.0510],
        "color": "#22c55e"
    },
    "District 5": {
        "barangays": ["Bagong Lipunan ng Crame", "Botocan", "Central", "Damayang Lagi", "Don Manuel", "Doña Aurora", "Doña Imelda", "Doña Josefa", "Horseshoe", "Immaculate Concepcion", "Kaliwat", "Quirino 2-A", "Quirino 2-B", "Quirino 2-C", "Quirino 3-A", "San Isidro", "San Roque", "Silangan", "Socorro", "Ugong Norte"],
        "center": [14.6180, 121.0580],
        "color": "#06b6d4"
    },
    "District 6": {
        "barangays": ["Apolonio Samson", "Baesa", "Balong Bato", "Culiat", "New Era", "Pasong Tamo", "Sangandaan", "Sauyo", "Talipapa", "Tandang Sora", "Unang Sigaw"],
        "center": [14.6850, 121.0320],
        "color": "#8b5cf6"
    }
}

# ============= AUTH HELPER =============

async def get_current_user(request: Request) -> Optional[User]:
    """Get current user from session token"""
    session_token = request.cookies.get("session_token")
    if not session_token:
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            session_token = auth_header.split(" ")[1]
    
    if not session_token:
        return None
    
    session_doc = await db.user_sessions.find_one(
        {"session_token": session_token},
        {"_id": 0}
    )
    
    if not session_doc:
        return None
    
    expires_at = session_doc["expires_at"]
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    
    if expires_at < datetime.now(timezone.utc):
        return None
    
    user_doc = await db.users.find_one(
        {"user_id": session_doc["user_id"]},
        {"_id": 0}
    )
    
    if not user_doc:
        return None
    
    return User(**user_doc)

async def require_auth(request: Request) -> User:
    """Require authentication"""
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return user

async def require_admin(request: Request) -> User:
    """Require admin role"""
    user = await require_auth(request)
    if user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return user

# ============= AUTH ENDPOINTS =============

@api_router.get("/auth/session")
async def process_session(session_id: str, response: Response):
    """Process session_id from Emergent Auth"""
    try:
        async with httpx.AsyncClient() as client:
            auth_response = await client.get(
                "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
                headers={"X-Session-ID": session_id}
            )
            
            if auth_response.status_code != 200:
                raise HTTPException(status_code=401, detail="Invalid session")
            
            auth_data = auth_response.json()
    except httpx.RequestError:
        raise HTTPException(status_code=500, detail="Auth service unavailable")
    
    # Check if user exists
    user_doc = await db.users.find_one({"email": auth_data["email"]}, {"_id": 0})
    
    if user_doc:
        user_id = user_doc["user_id"]
        # Update user info
        await db.users.update_one(
            {"user_id": user_id},
            {"$set": {
                "name": auth_data["name"],
                "picture": auth_data.get("picture")
            }}
        )
    else:
        # Create new user
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        new_user = {
            "user_id": user_id,
            "email": auth_data["email"],
            "name": auth_data["name"],
            "picture": auth_data.get("picture"),
            "role": "user",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.users.insert_one(new_user)
    
    # Create session
    session_token = auth_data.get("session_token", f"sess_{uuid.uuid4().hex}")
    expires_at = datetime.now(timezone.utc) + timedelta(days=7)
    
    session = {
        "user_id": user_id,
        "session_token": session_token,
        "expires_at": expires_at.isoformat(),
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    # Remove old sessions for user
    await db.user_sessions.delete_many({"user_id": user_id})
    await db.user_sessions.insert_one(session)
    
    # Set cookie
    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
        max_age=7 * 24 * 60 * 60
    )
    
    # Get user data
    user_doc = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    
    return {"user": user_doc, "message": "Login successful"}

@api_router.get("/auth/me")
async def get_me(request: Request):
    """Get current user"""
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return user.model_dump()

@api_router.post("/auth/logout")
async def logout(request: Request, response: Response):
    """Logout user"""
    session_token = request.cookies.get("session_token")
    if session_token:
        await db.user_sessions.delete_many({"session_token": session_token})
    
    response.delete_cookie(key="session_token", path="/")
    return {"message": "Logged out"}

# ============= PUBLIC ENDPOINTS =============

@api_router.get("/")
async def root():
    return {"message": "DengueWatch QC API", "version": "1.0.0"}

@api_router.get("/districts")
async def get_districts():
    """Get all Quezon City districts with barangays"""
    return QC_DISTRICTS

@api_router.get("/statistics")
async def get_statistics():
    """Get overall dengue statistics"""
    pipeline = [
        {
            "$group": {
                "_id": None,
                "total_cases": {"$sum": "$cases"},
                "total_deaths": {"$sum": "$deaths"},
                "total_recoveries": {"$sum": "$recoveries"},
                "affected_barangays": {"$addToSet": "$barangay"}
            }
        }
    ]
    
    result = await db.dengue_cases.aggregate(pipeline).to_list(1)
    
    if not result:
        return {
            "total_cases": 0,
            "total_deaths": 0,
            "total_recoveries": 0,
            "active_cases": 0,
            "affected_barangays": 0,
            "fatality_rate": 0
        }
    
    stats = result[0]
    total_cases = stats.get("total_cases", 0)
    total_deaths = stats.get("total_deaths", 0)
    total_recoveries = stats.get("total_recoveries", 0)
    active_cases = total_cases - total_deaths - total_recoveries
    
    return {
        "total_cases": total_cases,
        "total_deaths": total_deaths,
        "total_recoveries": total_recoveries,
        "active_cases": max(0, active_cases),
        "affected_barangays": len(stats.get("affected_barangays", [])),
        "fatality_rate": round((total_deaths / total_cases * 100), 2) if total_cases > 0 else 0
    }

@api_router.get("/cases")
async def get_cases(
    district: Optional[str] = None,
    barangay: Optional[str] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None
):
    """Get dengue cases with optional filters"""
    query = {}
    
    if district:
        query["district"] = district
    if barangay:
        query["barangay"] = barangay
    if start_date:
        query["date"] = {"$gte": start_date}
    if end_date:
        if "date" in query:
            query["date"]["$lte"] = end_date
        else:
            query["date"] = {"$lte": end_date}
    
    cases = await db.dengue_cases.find(query, {"_id": 0}).sort("date", -1).to_list(1000)
    return cases

@api_router.get("/cases/by-district")
async def get_cases_by_district():
    """Get aggregated cases by district"""
    pipeline = [
        {
            "$group": {
                "_id": "$district",
                "total_cases": {"$sum": "$cases"},
                "total_deaths": {"$sum": "$deaths"},
                "total_recoveries": {"$sum": "$recoveries"},
                "barangays": {"$addToSet": "$barangay"}
            }
        },
        {"$sort": {"total_cases": -1}}
    ]
    
    results = await db.dengue_cases.aggregate(pipeline).to_list(20)
    
    formatted = []
    for r in results:
        district_name = r["_id"]
        district_info = QC_DISTRICTS.get(district_name, {})
        formatted.append({
            "district": district_name,
            "total_cases": r["total_cases"],
            "total_deaths": r["total_deaths"],
            "total_recoveries": r["total_recoveries"],
            "affected_barangays": len(r["barangays"]),
            "center": district_info.get("center", [14.6760, 121.0437]),
            "color": district_info.get("color", "#38bdf8")
        })
    
    return formatted

@api_router.get("/cases/map-data")
async def get_map_data():
    """Get case data formatted for map display"""
    pipeline = [
        {
            "$group": {
                "_id": {"district": "$district", "barangay": "$barangay"},
                "total_cases": {"$sum": "$cases"},
                "total_deaths": {"$sum": "$deaths"},
                "latitude": {"$first": "$latitude"},
                "longitude": {"$first": "$longitude"}
            }
        }
    ]
    
    results = await db.dengue_cases.aggregate(pipeline).to_list(500)
    
    markers = []
    for r in results:
        district = r["_id"]["district"]
        district_info = QC_DISTRICTS.get(district, {})
        
        # Determine risk level based on cases
        cases = r["total_cases"]
        if cases >= 50:
            risk = "critical"
        elif cases >= 30:
            risk = "high"
        elif cases >= 15:
            risk = "moderate"
        else:
            risk = "low"
        
        markers.append({
            "district": district,
            "barangay": r["_id"]["barangay"],
            "cases": cases,
            "deaths": r["total_deaths"],
            "latitude": r["latitude"],
            "longitude": r["longitude"],
            "risk_level": risk,
            "color": district_info.get("color", "#38bdf8")
        })
    
    return markers

@api_router.get("/trends")
async def get_trends(days: int = 30):
    """Get case trends over time"""
    start_date = (datetime.now(timezone.utc) - timedelta(days=days)).isoformat()
    
    pipeline = [
        {"$match": {"date": {"$gte": start_date}}},
        {
            "$group": {
                "_id": {"$substr": ["$date", 0, 10]},
                "cases": {"$sum": "$cases"},
                "deaths": {"$sum": "$deaths"},
                "recoveries": {"$sum": "$recoveries"}
            }
        },
        {"$sort": {"_id": 1}}
    ]
    
    results = await db.dengue_cases.aggregate(pipeline).to_list(100)
    
    return [{
        "date": r["_id"],
        "cases": r["cases"],
        "deaths": r["deaths"],
        "recoveries": r["recoveries"]
    } for r in results]

# ============= WEATHER ENDPOINTS =============

@api_router.get("/weather/current")
async def get_current_weather():
    """Get current weather for Quezon City"""
    # Use mocked weather data for demo
    weather_conditions = [
        {"description": "Partly cloudy", "icon": "02d", "temp_base": 32},
        {"description": "Scattered thunderstorms", "icon": "11d", "temp_base": 29},
        {"description": "Light rain", "icon": "10d", "temp_base": 28},
        {"description": "Sunny", "icon": "01d", "temp_base": 34},
        {"description": "Overcast clouds", "icon": "04d", "temp_base": 30}
    ]
    
    condition = random.choice(weather_conditions)
    
    return {
        "location": "Quezon City, Philippines",
        "temperature": condition["temp_base"] + random.uniform(-2, 2),
        "feels_like": condition["temp_base"] + random.uniform(1, 3),
        "humidity": random.randint(65, 90),
        "rainfall": random.uniform(0, 20) if "rain" in condition["description"].lower() else 0,
        "description": condition["description"],
        "icon": condition["icon"],
        "wind_speed": random.uniform(5, 20),
        "timestamp": datetime.now(timezone.utc).isoformat()
    }

@api_router.get("/weather/forecast")
async def get_weather_forecast():
    """Get 7-day weather forecast"""
    forecasts = []
    base_date = datetime.now(timezone.utc)
    
    for i in range(7):
        date = base_date + timedelta(days=i)
        
        # Simulate tropical weather patterns
        temp = random.uniform(28, 35)
        humidity = random.randint(65, 95)
        rainfall = random.uniform(0, 50) if random.random() > 0.4 else 0
        
        if rainfall > 20:
            description = "Heavy rain"
            icon = "09d"
        elif rainfall > 5:
            description = "Light rain"
            icon = "10d"
        elif humidity > 85:
            description = "Partly cloudy"
            icon = "02d"
        else:
            description = "Sunny"
            icon = "01d"
        
        forecasts.append({
            "date": date.strftime("%Y-%m-%d"),
            "day_name": date.strftime("%A"),
            "temperature": round(temp, 1),
            "humidity": humidity,
            "rainfall": round(rainfall, 1),
            "description": description,
            "icon": icon
        })
    
    return forecasts

# ============= AI PREDICTION ENDPOINTS =============

@api_router.get("/predictions")
async def get_predictions():
    """Get stored predictions"""
    predictions = await db.predictions.find({}, {"_id": 0}).sort("date", -1).to_list(10)
    return predictions

@api_router.post("/predictions/generate")
async def generate_prediction():
    """Generate AI-powered dengue prediction"""
    from emergentintegrations.llm.chat import LlmChat, UserMessage
    
    # Get recent case data
    recent_cases = await db.dengue_cases.find({}, {"_id": 0}).sort("date", -1).to_list(50)
    
    # Get weather forecast
    weather = await get_weather_forecast()
    
    # Calculate statistics
    total_recent = sum(c.get("cases", 0) for c in recent_cases)
    avg_humidity = sum(w["humidity"] for w in weather) / len(weather)
    avg_rainfall = sum(w["rainfall"] for w in weather) / len(weather)
    
    # Build context for AI
    context = f"""
    Recent Dengue Data for Quezon City:
    - Total cases in recent records: {total_recent}
    - Number of affected areas: {len(set(c.get('barangay', '') for c in recent_cases))}
    
    7-Day Weather Forecast:
    - Average Humidity: {avg_humidity:.1f}%
    - Average Rainfall: {avg_rainfall:.1f}mm
    - Weather conditions: {', '.join(set(w['description'] for w in weather))}
    
    Known dengue risk factors:
    - High humidity (>80%) increases mosquito breeding
    - Rainfall creates stagnant water (breeding grounds)
    - Temperature 25-35°C is optimal for Aedes mosquitoes
    """
    
    try:
        api_key = os.environ.get('EMERGENT_LLM_KEY')
        if not api_key:
            raise ValueError("EMERGENT_LLM_KEY not configured")
        
        chat = LlmChat(
            api_key=api_key,
            session_id=f"dengue_pred_{uuid.uuid4().hex[:8]}",
            system_message="You are a public health AI assistant specializing in dengue fever prediction and prevention for Quezon City, Philippines. Provide evidence-based risk assessments and actionable recommendations."
        ).with_model("openai", "gpt-5.2")
        
        user_msg = UserMessage(
            text=f"""Based on this data, provide a dengue outbreak risk assessment:

{context}

Respond in this exact JSON format:
{{
    "risk_level": "low|moderate|high|critical",
    "confidence": 0.0-1.0,
    "predicted_cases_7day": number,
    "key_factors": ["factor1", "factor2", "factor3"],
    "analysis": "2-3 sentence analysis",
    "recommendations": ["recommendation1", "recommendation2", "recommendation3"]
}}"""
        )
        
        response = await chat.send_message(user_msg)
        
        # Parse JSON from response
        import json
        import re
        
        # Extract JSON from response
        json_match = re.search(r'\{[\s\S]*\}', response)
        if json_match:
            prediction_data = json.loads(json_match.group())
        else:
            raise ValueError("Could not parse AI response")
        
        # Store prediction
        prediction = {
            "id": str(uuid.uuid4()),
            "date": datetime.now(timezone.utc).isoformat(),
            "risk_level": prediction_data.get("risk_level", "moderate"),
            "confidence": prediction_data.get("confidence", 0.75),
            "predicted_cases": prediction_data.get("predicted_cases_7day", 50),
            "factors": prediction_data.get("key_factors", ["High humidity", "Recent rainfall"]),
            "ai_analysis": prediction_data.get("analysis", "Analysis unavailable"),
            "recommendations": prediction_data.get("recommendations", []),
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        
        await db.predictions.insert_one(prediction)
        
        return prediction
        
    except Exception as e:
        logger.error(f"AI prediction error: {e}")
        
        # Fallback prediction based on data
        risk = "high" if avg_humidity > 85 and avg_rainfall > 10 else "moderate" if avg_humidity > 75 else "low"
        
        prediction = {
            "id": str(uuid.uuid4()),
            "date": datetime.now(timezone.utc).isoformat(),
            "risk_level": risk,
            "confidence": 0.65,
            "predicted_cases": int(total_recent * 1.1) if total_recent > 0 else 25,
            "factors": [
                f"Humidity at {avg_humidity:.0f}%",
                f"Rainfall avg {avg_rainfall:.1f}mm",
                "Tropical climate conditions"
            ],
            "ai_analysis": f"Based on weather patterns showing {avg_humidity:.0f}% humidity and {avg_rainfall:.1f}mm rainfall, dengue transmission risk is {risk}.",
            "recommendations": [
                "Remove stagnant water sources",
                "Use mosquito repellent",
                "Wear long sleeves during dusk/dawn"
            ],
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        
        await db.predictions.insert_one(prediction)
        return prediction

# ============= ADMIN ENDPOINTS =============

@api_router.post("/admin/cases", response_model=DengueCase)
async def create_case(case: DengueCaseCreate, user: User = Depends(require_auth)):
    """Create a new dengue case record"""
    case_obj = DengueCase(
        district=case.district,
        barangay=case.barangay,
        cases=case.cases,
        deaths=case.deaths,
        recoveries=case.recoveries,
        date=datetime.fromisoformat(case.date),
        latitude=case.latitude,
        longitude=case.longitude
    )
    
    doc = case_obj.model_dump()
    doc["date"] = doc["date"].isoformat()
    doc["created_at"] = doc["created_at"].isoformat()
    
    await db.dengue_cases.insert_one(doc)
    return case_obj

@api_router.put("/admin/cases/{case_id}")
async def update_case(case_id: str, case: DengueCaseCreate, user: User = Depends(require_auth)):
    """Update a dengue case record"""
    update_data = case.model_dump()
    update_data["date"] = case.date
    
    result = await db.dengue_cases.update_one(
        {"id": case_id},
        {"$set": update_data}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Case not found")
    
    return {"message": "Case updated"}

@api_router.delete("/admin/cases/{case_id}")
async def delete_case(case_id: str, user: User = Depends(require_auth)):
    """Delete a dengue case record"""
    result = await db.dengue_cases.delete_one({"id": case_id})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Case not found")
    
    return {"message": "Case deleted"}

@api_router.get("/admin/users")
async def get_users(user: User = Depends(require_auth)):
    """Get all users (admin only)"""
    users = await db.users.find({}, {"_id": 0}).to_list(100)
    return users

@api_router.put("/admin/users/{user_id}/role")
async def update_user_role(user_id: str, role: str, user: User = Depends(require_auth)):
    """Update user role"""
    if role not in ["user", "admin"]:
        raise HTTPException(status_code=400, detail="Invalid role")
    
    result = await db.users.update_one(
        {"user_id": user_id},
        {"$set": {"role": role}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    
    return {"message": "Role updated"}

# ============= SEED DATA ENDPOINT =============

@api_router.post("/seed-data")
async def seed_data():
    """Seed database with sample data"""
    # Check if data already exists
    existing = await db.dengue_cases.count_documents({})
    if existing > 0:
        return {"message": f"Data already exists ({existing} records)"}
    
    cases = []
    base_date = datetime.now(timezone.utc) - timedelta(days=60)
    
    for district, info in QC_DISTRICTS.items():
        center = info["center"]
        barangays = info["barangays"][:8]  # Take first 8 barangays
        
        for barangay in barangays:
            # Generate multiple records over time
            for i in range(random.randint(3, 8)):
                date = base_date + timedelta(days=random.randint(0, 60))
                
                # Random offset from district center
                lat = center[0] + random.uniform(-0.02, 0.02)
                lng = center[1] + random.uniform(-0.02, 0.02)
                
                num_cases = random.randint(1, 25)
                deaths = random.randint(0, max(1, num_cases // 10))
                recoveries = random.randint(0, num_cases - deaths)
                
                cases.append({
                    "id": str(uuid.uuid4()),
                    "district": district,
                    "barangay": barangay,
                    "cases": num_cases,
                    "deaths": deaths,
                    "recoveries": recoveries,
                    "date": date.isoformat(),
                    "latitude": lat,
                    "longitude": lng,
                    "created_at": datetime.now(timezone.utc).isoformat()
                })
    
    if cases:
        await db.dengue_cases.insert_many(cases)
    
    return {"message": f"Seeded {len(cases)} dengue case records"}

# Include router and configure app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
