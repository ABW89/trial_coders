import pandas as pd
import numpy as np
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sklearn.ensemble import IsolationForest
import random
import sqlite3
import datetime

# ==========================================
# SMART CITY AI ENGINE - HACKATHON MVP
# ==========================================
# This API represents the central nervous system of the Smart City Platform.
# It handles anomaly detection, forecasting stubs, and insight generation.

app = FastAPI(
    title="Smart City AI Engine API",
    description="Backend AI Services for the Smart City Data Analyzer",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Database Setup (SQLite for Hackathon MVP) ---
def init_db():
    conn = sqlite3.connect("smart_city_data.db")
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS metrics_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TEXT,
            sensor_id TEXT,
            vehicle_count_per_hr REAL,
            avg_speed_kmh REAL,
            is_anomaly BOOLEAN,
            energy_usage_mw REAL,
            predicted_energy_mw REAL,
            air_quality_index REAL,
            avg_traffic_congestion_pct REAL,
            public_transport_ridership INTEGER,
            water_consumption_kl REAL
        )
    ''')
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS climate_baselines (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            year INTEGER,
            avg_temp_c REAL,
            max_temp_c REAL,
            min_temp_c REAL,
            annual_rainfall_mm REAL,
            avg_humidity_pct REAL,
            avg_pm25 REAL,
            heatwave_days INTEGER,
            coldwave_days INTEGER,
            avg_wind_speed_kmh REAL
        )
    ''')

    # Seed 17 years of data if empty
    cursor.execute('SELECT COUNT(*) FROM climate_baselines')
    if cursor.fetchone()[0] == 0:
        base_temp = 32.0; base_rain = 1200.0; base_pm25 = 45.0
        for i in range(17):
            year = 2010 + i
            trend = i * 0.1
            avg_temp = base_temp + trend + random.uniform(-0.5, 0.5)
            max_temp = avg_temp + 10.0 + random.uniform(0, 2.0)
            min_temp = avg_temp - 15.0 - random.uniform(0, 1.0)
            rain = base_rain - (i * 20) + random.uniform(-100, 100)
            pm25 = base_pm25 + (i * 2) + random.uniform(-5, 5)
            
            cursor.execute('''
                INSERT INTO climate_baselines (
                    year, avg_temp_c, max_temp_c, min_temp_c, 
                    annual_rainfall_mm, avg_humidity_pct, avg_pm25, 
                    heatwave_days, coldwave_days, avg_wind_speed_kmh
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (year, avg_temp, max_temp, min_temp, max(0, rain), 
                  random.uniform(40, 60), pm25, int(5 + i*0.5), int(10 - i*0.2), random.uniform(10, 20)))

    conn.commit()
    conn.close()

init_db()

# --- 1. AI Model Initialization (Mocked for Hackathon) ---

# We utilize an Isolation Forest to detect anomalies in multivariate data.
# In a real scenario, you'd train this on a database and load via joblib/pickle.
print("Initializing and Training AI Models...")
traffic_model = IsolationForest(contamination=0.05, random_state=42)

# Generate some historical dummy data representing "normal" city conditions
historical_data = pd.DataFrame({
    'vehicle_count_per_hr': np.random.normal(500, 100, 1000), 
    'avg_speed_kmh': np.random.normal(45, 10, 1000)
})
traffic_model.fit(historical_data)

# --- 2. Data Models (Pydantic) ---

class TrafficSensorData(BaseModel):
    sensor_id: str
    vehicle_count_per_hr: float
    avg_speed_kmh: float
    timestamp: str

class CityMetrics(BaseModel):
    avg_traffic_congestion_pct: float
    air_quality_index: float
    energy_usage_mw: float
    public_transport_ridership: int
    water_consumption_kl: float

# --- 3. API Endpoints ---

@app.get("/")
def health_check():
    return {"status": "online", "message": "Smart City AI Engine is running."}

@app.post("/api/v1/analyze/traffic-anomaly")
def analyze_traffic_anomaly(data: TrafficSensorData):
    """
    Receives real-time sensor data and uses the isolation forest
    to determine if the current traffic state is anomalous.
    """
    # Format incoming data for the model
    df_current = pd.DataFrame([[data.vehicle_count_per_hr, data.avg_speed_kmh]], 
                              columns=['vehicle_count_per_hr', 'avg_speed_kmh'])
    
    # Predict (1 = Normal, -1 = Anomaly)
    prediction = traffic_model.predict(df_current)[0]
    
    is_anomaly = True if prediction == -1 else False
    
    # Store to DB roughly with current time
    conn = sqlite3.connect("smart_city_data.db")
    cursor = conn.cursor()
    cursor.execute('''
        INSERT INTO metrics_history (
            timestamp, sensor_id, vehicle_count_per_hr, avg_speed_kmh, is_anomaly
        ) VALUES (?, ?, ?, ?, ?)
    ''', (datetime.datetime.now().isoformat(), data.sensor_id, data.vehicle_count_per_hr, data.avg_speed_kmh, is_anomaly))
    conn.commit()
    conn.close()

    return {
        "sensor_id": data.sensor_id,
        "is_anomaly": is_anomaly,
        "confidence_score": "high",  # Can be derived from decision_function
        "action_required": "Dispatch traffic management team immediately." if is_anomaly else "None. Flow is normal."
    }

@app.post("/api/v1/forecast/energy")
def forecast_energy_usage(current_mw: float):
    """
    A stub for Time-Series forecasting (e.g., replacing with Meta Prophet).
    Predicts the energy usage for the next hour.
    """
    # For MVP, we use a controlled randomized multiplier. 
    # Replace this block with Prophet/ARIMA inference in the real hackathon.
    predicted_next_hour = current_mw * random.uniform(0.95, 1.15)
    
    conn = sqlite3.connect("smart_city_data.db")
    cursor = conn.cursor()
    cursor.execute('''
        INSERT INTO metrics_history (
            timestamp, sensor_id, energy_usage_mw, predicted_energy_mw
        ) VALUES (?, ?, ?, ?)
    ''', (datetime.datetime.now().isoformat(), "energy_grid_01", current_mw, predicted_next_hour))
    conn.commit()
    conn.close()

    return {
        "current_usage_mw": current_mw,
        "predicted_next_hour_mw": round(predicted_next_hour, 2),
        "status": "Critical Demand Approaching" if predicted_next_hour > 1000 else "Stable"
    }

@app.post("/api/v1/insights/generate")
def generate_natural_language_insights(metrics: CityMetrics):
    """
    Takes overall city metrics and generates a human-readable recommendation.
    In a full implementation, you'd pass this schema to OpenAI via LangChain.
    """
    insights = []
    
    # Rule-based fallback/preprocessing before hitting LLM
    if metrics.avg_traffic_congestion_pct > 75.0:
        insights.append(f"Traffic congestion is severe ({metrics.avg_traffic_congestion_pct}%). Consider adjusting smart traffic light timings.")
    
    if metrics.air_quality_index > 150.0:
        insights.append(f"Air Quality Index has reached unhealthy levels ({metrics.air_quality_index}). Issue public health advisories and optimize traffic routing away from downtown.")
        
    if metrics.energy_usage_mw > 900.0:
        insights.append(f"City grid is under heavy load ({metrics.energy_usage_mw} MW). Suggest enabling smart-grid demand response protocols.")
        
    if metrics.public_transport_ridership > 10000:
        insights.append(f"Public transport network at overcapacity ({metrics.public_transport_ridership} riders). Deploy supplementary bus fleets to trunk routes.")
        
    if metrics.water_consumption_kl > 5000:
        insights.append(f"Water grid reporting anomalous high flow ({metrics.water_consumption_kl} kL). Potential main pipeline breach detected.")

    if not insights:
        insights.append("All primary city metrics operate within efficient and normal parameters.")

    # Update latest DB row with these metrics (simplified mapping)
    conn = sqlite3.connect("smart_city_data.db")
    cursor = conn.cursor()
    cursor.execute('''
        INSERT INTO metrics_history (
            timestamp, sensor_id, avg_traffic_congestion_pct, air_quality_index, energy_usage_mw, public_transport_ridership, water_consumption_kl
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
    ''', (datetime.datetime.now().isoformat(), "city_aggregator", metrics.avg_traffic_congestion_pct, metrics.air_quality_index, metrics.energy_usage_mw, metrics.public_transport_ridership, metrics.water_consumption_kl))
    conn.commit()
    conn.close()

    # --- LLM Integration Example (Pseudo-code) ---
    # prompt = f"Analyze these city conditions and suggest 2 action items for the mayor: {metrics.json()}"
    # llm_response = openai.ChatCompletion.create(model="gpt-4", messages=[{"role": "user", "content": prompt}])
    # insights = llm_response.choices[0].message.content

    return {
        "timestamp": pd.Timestamp.now().isoformat(),
        "generated_insights": insights,
        "llm_prompt_utilized": f"Generate actionable mayoral insight for: {metrics.dict()}"
    }

class ChatRequest(BaseModel):
    query: str
    context: dict

@app.post("/api/v1/chat/converse")
def analyze_chat_query(data: ChatRequest):
    """
    Simulates a conversational LLM 'City Copilot'.
    Parses the user's string query and returns a tactical response based on live telemetry.
    """
    query = data.query.lower()
    ctx = data.context
    
    # Mock LLM reasoning
    response_text = "I am monitoring the city grid. How can I assist you today, Mayor?"
    
    if "traffic" in query or "congestion" in query:
        if ctx.get('is_anomaly'):
            response_text = f"CRITICAL: The Isolation Forest AI has detected a severe traffic anomaly at sensor {ctx.get('sensor_id')}. Vehicle flow has dropped to {round(ctx.get('avg_speed_kmh', 0))} km/h. Recommend dispatching emergency routing units immediately."
        else:
            response_text = f"Traffic is currently stable. City-wide average speed is {round(ctx.get('avg_speed_kmh', 45))} km/h with a {round(ctx.get('avg_traffic_congestion_pct', 30))}% congestion rate."
            
    elif "water" in query or "pipeline" in query:
        water_kL = ctx.get('water_consumption_kl', 3000)
        if water_kL > 5000:
            response_text = f"ALERT: High volume anomaly detected in the water grid. Flow rate is currently at {round(water_kL)} kL/hr. This indicates a potential main artery breach. I have flagged coordinates for maintenance crews."
        else:
            response_text = f"The city water grid is operating nominally at {round(water_kL)} kL/hr. No irregular pressure drops detected."
            
    elif "energy" in query or "power" in query or "grid" in query:
        power = ctx.get('energy_usage_mw', 500)
        if power > 900:
            response_text = f"WARNING: The smart grid is experiencing peak load ({round(power)} MW). I forecast this will strain transformers in the industrial sector. I recommend initiating rolling brownouts for non-essential commercial zones."
        else:
            response_text = f"Energy reserves are optimal. Current grid draw is {round(power)} MW. No demand-response interventions are required at this time."
            
    elif "pollution" in query or "air" in query or "aqi" in query:
         aqi = ctx.get('air_quality_index', 50)
         if aqi > 150:
             response_text = f"Air Quality has reached hazardous levels (AQI: {round(aqi)}). I recommend halting all outdoor municipal construction and issuing a public health advisory."
         else:
             response_text = f"Air quality is currently acceptable at an AQI of {round(aqi)}. PM2.5 sensors show baseline readings."
             
    elif "transport" in query or "bus" in query or "train" in query:
        riders = ctx.get('public_transport_ridership', 5000)
        if riders > 10000:
             response_text = f"The public transit grid is critically overcapacity with over {riders} active riders. Commuter chokepoints detected at central hubs. Suggest deploying reserve bus fleets to trunk route Alpha."
        else:
             response_text = f"Public transit is flowing smoothly. Current active ridership is tracking at {riders} citizens."

    elif "hello" in query or "hi" in query:
        response_text = "Greetings! I am the Smart City AI Engine. I am continuously monitoring grid status, traffic telemetry, and environmental data. What would you like a tactical readout on?"

    return {
        "response": response_text,
        "model_used": "mocked-gpt-4-turbo"
    }

@app.get("/api/v1/data/history")
def get_historical_data(limit: int = 50):
    """
    Fetches the latest metrics history for the frontend dashboard.
    """
    conn = sqlite3.connect("smart_city_data.db")
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM metrics_history ORDER BY id DESC LIMIT ?', (limit,))
    rows = cursor.fetchall()
    conn.close()
    
    return [dict(row) for row in rows]

# --- City Specific Constants (Mocking actual database relations for Hackathon) ---
CITY_PROFILES = {
    "Nagpur": {"base_temp": 34.0, "base_rain": 1100.0, "base_pm25": 55.0, "desc": "Central India - High heat index"},
    "Mumbai": {"base_temp": 30.0, "base_rain": 2400.0, "base_pm25": 85.0, "desc": "Coastal - High humidity, heavy monsoon"},
    "Delhi": {"base_temp": 28.0, "base_rain": 700.0, "base_pm25": 160.0, "desc": "Northern Plains - Extreme winters/summers, severe pollution"}
}

@app.get("/api/v1/climate/history")
def get_climate_history(city_name: str = "Nagpur"):
    """
    Fetches the 17-year historical climate baselines for the Climate Dashboard.
    For the MVP, we dynamically offset the base data using the city profile to simulate different regions.
    """
    conn = sqlite3.connect("smart_city_data.db")
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM climate_baselines ORDER BY year ASC')
    rows = cursor.fetchall()
    conn.close()
    
    # Simulate city differences locally
    profile = CITY_PROFILES.get(city_name, CITY_PROFILES["Nagpur"])
    temp_diff = profile["base_temp"] - 32.0
    rain_diff_pct = (profile["base_rain"] - 1200.0) / 1200.0
    pm_diff_pct = (profile["base_pm25"] - 45.0) / 45.0

    adjusted_history = []
    for r in rows:
        adjusted_history.append({
            "year": r["year"],
            "avg_temp_c": r["avg_temp_c"] + temp_diff,
            "max_temp_c": r["max_temp_c"] + temp_diff,
            "annual_rainfall_mm": max(0, r["annual_rainfall_mm"] * (1 + rain_diff_pct)),
            "avg_pm25": max(0, r["avg_pm25"] * (1 + pm_diff_pct)),
            "heatwave_days": r["heatwave_days"] + (5 if temp_diff > 0 else -2)
        })
    
    return adjusted_history

@app.get("/api/v1/climate/indicators")
def get_climate_indicators(city_name: str = "Nagpur"):
    """Calculates Severity Score and indicator shifts from historic (2010) to current (2026)."""
    
    history = get_climate_history(city_name)
    historic = history[0]
    current = history[-1]
    
    temp_change_c = round(current['avg_temp_c'] - historic['avg_temp_c'], 1)
    rain_change_pct = round(((current['annual_rainfall_mm'] - historic['annual_rainfall_mm']) / historic['annual_rainfall_mm']) * 100, 1)
    pm25_change_pct = round(((current['avg_pm25'] - historic['avg_pm25']) / historic['avg_pm25']) * 100, 1)
    heatwave_change = current['heatwave_days'] - historic['heatwave_days']
    
    # Adjust severity based on city
    score_base = 30
    if city_name == "Delhi": score_base += 20
    if city_name == "Mumbai": score_base += 10

    score_penalty = (temp_change_c * 5) + (pm25_change_pct * 0.5) + (abs(rain_change_pct) * 0.2)
    severity_score = min(100, max(0, int(score_base + score_penalty)))
    
    severity_label = "Low"
    if severity_score > 80: severity_label = "Critical"
    elif severity_score > 60: severity_label = "Very High"
    elif severity_score > 40: severity_label = "High"
    elif severity_score > 20: severity_label = "Moderate"
    
    return {
        "city": city_name,
        "historic_year": historic['year'],
        "current_year": current['year'],
        "severity_score": severity_score,
        "severity_label": severity_label,
        "changes": {
            "temperature_c": temp_change_c,
            "rainfall_pct": rain_change_pct,
            "pm25_pct": pm25_change_pct,
            "heatwave_days": heatwave_change
        }
    }

class CityForecastRequest(BaseModel):
    city_name: str
    current_aqi: float
    avg_temp: float

@app.post("/api/v1/analyze/city-forecast")
def analyze_city_forecast(data: CityForecastRequest):
    """
    Simulates an AI agent predicting future AQI and Climate impact for a specific location.
    In a fully fleshed out product, this would query an LLM or a trained predictive climate model.
    """
    city = data.city_name
    aqi = data.current_aqi
    temp = data.avg_temp

    forecast_years = [2030, 2040, 2050]
    predictions = []

    # Simple deterministic AI mocking based on input coefficients
    for year in forecast_years:
        years_ahead = year - 2026
        
        # Calculate impact logic
        temp_shift = years_ahead * 0.08  # ~ +0.8C per decade
        aqi_shift = years_ahead * 2.5    # AQI gets worse over time

        if city == "Delhi":
            aqi_shift *= 1.5 # Delhi degrades AQI faster
        elif city == "Mumbai":
            temp_shift *= 0.8 # Coastal mitigates extreme temp shifts 

        predicted_temp = temp + temp_shift
        predicted_aqi = aqi + aqi_shift

        predictions.append({
            "year": year,
            "predicted_temp_c": round(predicted_temp, 1),
            "predicted_aqi": round(predicted_aqi, 0),
            "risk_factor": "High" if predicted_aqi > 200 or predicted_temp > 40 else "Moderate"
        })

    # Generate the AI Natural Language Summary
    ai_summary = f"Based on historical telemetry for {city}, our models project a concerning linear degradation in air quality. By 2050, average temperatures could rise by +{round(predictions[-1]['predicted_temp_c'] - temp, 1)}°C. We strongly advise {city} administrators to enforce strict zoning regulations and green-initiatives immediately to offset the projected {round(predictions[-1]['predicted_aqi'])} average AQI."

    return {
        "city_analyzed": city,
        "ai_summary": ai_summary,
        "forecast_timeline": predictions
    }

class GeographicAnalysisRequest(BaseModel):
    city_name: str
    severity_score: int

@app.post("/api/v1/analyze/geography")
def analyze_geography(data: GeographicAnalysisRequest):
    """
    Simulates AI analyzing city topography to determine Safe Habitats vs Danger Zones.
    """
    city = data.city_name
    score = data.severity_score
    
    # Mocking Geographic logic based on City profile
    danger_zones = []
    safe_zones = []
    
    if city == "Mumbai":
        danger_zones.extend([
            {"area": "Coastal Slums (Dharavi margins)", "risk": "High Flood Exposure, Coastal Erosion"},
            {"area": "Colaba Low-lying districts", "risk": "Severe Waterlogging"}
        ])
        safe_zones.extend([
            {"area": "Navi Mumbai Tech Parks", "reason": "Elevated, Modern Drainage"},
            {"area": "Sanjay Gandhi National Park Periphery", "reason": "High Canopy Cover, 2°C Cooler"}
        ])
    elif city == "Delhi":
        danger_zones.extend([
            {"area": "Industrial Sectors (Bawana, Narela)", "risk": "Extreme PM2.5 Toxicity"},
            {"area": "Old Delhi Highly Congested Zones", "risk": "Urban Heat Island Effect (+4°C)"}
        ])
        safe_zones.extend([
            {"area": "Lutyens' Delhi", "reason": "High Tree Density, Low Congestion"},
            {"area": "Vasant Kunj Residential", "reason": "Elevated Air Quality Corridors"}
        ])
    else: # Default/Nagpur
        danger_zones.extend([
            {"area": "Sitabuldi Commercial Hub", "risk": "Extreme Urban Heat Island, Zero Shade"},
            {"area": "Industrial Estate (MIDC)", "risk": "High Thermal Emissions"}
        ])
        safe_zones.extend([
            {"area": "Civil Lines", "reason": "Green Cover, 3°C cooler than center"},
            {"area": "Ambazari Lake Periphery", "reason": "Water Body Cooling Effect"}
        ])
        
    # Scale risk based on severity
    recommendation = "Maintain standard zoning protocols."
    if score >= 60:
         danger_zones.append({"area": "All un-shaded pedestrian corridors", "risk": f"Immediate Heatstroke Danger (Score {score})"})
         recommendation = "URGENT: Halt new residential construction in all identified Danger Zones. Relocate vulnerable populations."
         
    return {
        "city": city,
        "ai_zoning_recommendation": recommendation,
        "danger_zones": danger_zones,
        "safe_zones": safe_zones
    }

class UsageLimitsRequest(BaseModel):
    city_name: str
    severity_score: int
    current_aqi: float
    current_temp: float

@app.post("/api/v1/analyze/usage-limits")
def analyze_usage_limits(data: UsageLimitsRequest):
    """
    AI Governor generating dynamic, actionable restrictions based on current severe telemetry.
    """
    actions = []
    
    if data.current_temp > 40.0:
        actions.append({
            "type": "MANDATORY HALT",
            "sector": "Construction & Outdoor Labor",
            "rule": "Cease all outdoor manual labor between 11 AM and 4 PM to prevent heat casualties."
        })
    elif data.current_temp > 35.0:
        actions.append({
            "type": "WARNING",
            "sector": "Public Transport",
            "rule": "Mandate AC in all public buses. Deploy emergency cooling stations at major transit hubs."
        })
        
    if data.current_aqi > 150:
         actions.append({
            "type": "RESTRICTION",
            "sector": "Industrial Emissions",
            "rule": "Curtail factory operations by 30% until PM2.5 drops below 100."
         })
         actions.append({
            "type": "PUBLIC ADVISORY",
            "sector": "Education/Schools",
            "rule": "Halt all outdoor recess and physical education classes."
         })
         
    if data.severity_score >= 70:
        actions.append({
            "type": "CRITICAL GOVERNANCE",
            "sector": "Energy Grid",
            "rule": "Initiate rolling brownouts for non-essential commercial zones to guarantee hospital power supply."
        })
        
    if not actions:
        actions.append({
            "type": "GREEN STATUS",
            "sector": "City-wide",
            "rule": "No AI-governed restrictions necessary. Conditions optimal."
        })
        
    return {
        "city": data.city_name,
        "enforcement_level": "High" if len(actions) > 1 and data.severity_score > 50 else "Watchful",
        "actionable_limits": actions
    }

@app.get("/api/v1/climate/indicators")
def get_climate_indicators():
    """Calculates Severity Score and indicator shifts from historic (2010) to current (2026)."""
    conn = sqlite3.connect("smart_city_data.db")
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    cursor.execute('SELECT * FROM climate_baselines ORDER BY year ASC LIMIT 1')
    historic = dict(cursor.fetchone())
    
    cursor.execute('SELECT * FROM climate_baselines ORDER BY year DESC LIMIT 1')
    current = dict(cursor.fetchone())
    conn.close()
    
    temp_change_c = round(current['avg_temp_c'] - historic['avg_temp_c'], 1)
    rain_change_pct = round(((current['annual_rainfall_mm'] - historic['annual_rainfall_mm']) / historic['annual_rainfall_mm']) * 100, 1)
    humidity_change_pct = round(((current['avg_humidity_pct'] - historic['avg_humidity_pct']) / historic['avg_humidity_pct']) * 100, 1)
    pm25_change_pct = round(((current['avg_pm25'] - historic['avg_pm25']) / historic['avg_pm25']) * 100, 1)
    heatwave_change = current['heatwave_days'] - historic['heatwave_days']
    coldwave_change = current['coldwave_days'] - historic['coldwave_days']
    wind_change = round(current['avg_wind_speed_kmh'] - historic['avg_wind_speed_kmh'], 1)
    
    score_base = 30
    score_penalty = (temp_change_c * 5) + (pm25_change_pct * 0.5) + (abs(rain_change_pct) * 0.2)
    severity_score = min(100, max(0, int(score_base + score_penalty)))
    
    severity_label = "Low"
    if severity_score > 80: severity_label = "Critical"
    elif severity_score > 60: severity_label = "Very High"
    elif severity_score > 40: severity_label = "High"
    elif severity_score > 20: severity_label = "Moderate"
    
    return {
        "historic_year": historic['year'],
        "current_year": current['year'],
        "severity_score": severity_score,
        "severity_label": severity_label,
        "changes": {
            "temperature_c": temp_change_c,
            "rainfall_pct": rain_change_pct,
            "humidity_pct": humidity_change_pct,
            "pm25_pct": pm25_change_pct,
            "heatwave_days": heatwave_change,
            "coldwave_days": coldwave_change,
            "wind_speed_kmh": wind_change
        }
    }

if __name__ == "__main__":
    import uvicorn
    # To run this script locally: `python smart_city_ai_api.py`
    uvicorn.run(app, host="0.0.0.0", port=8000)
