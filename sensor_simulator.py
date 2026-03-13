import time
import requests
import random
import threading
from datetime import datetime

API_URL = "http://localhost:8000/api/v1"

def simulate_traffic():
    while True:
        try:
            data = {
                "sensor_id": f"traffic_cam_{random.randint(1, 5)}",
                "vehicle_count_per_hr": random.uniform(200, 800),
                "avg_speed_kmh": random.uniform(10, 60),
                "timestamp": datetime.now().isoformat()
            }
            # Occasionally generate an anomaly
            if random.random() < 0.1:
                data["vehicle_count_per_hr"] = random.uniform(1000, 1500)
                data["avg_speed_kmh"] = random.uniform(0, 10)
                
            requests.post(f"{API_URL}/analyze/traffic-anomaly", json=data)
            print(f"[{datetime.now().strftime('%H:%M:%S')}] Sent Traffic Data: {data['sensor_id']}")
        except Exception as e:
            pass # print(f"Traffic Simulation Error: {e}")
        time.sleep(5)  # Send every 5 seconds

def simulate_energy():
    current_mw = 500.0
    while True:
        try:
            # Fluctuate energy
            current_mw = current_mw + random.uniform(-50, 60)
            if current_mw < 300: current_mw = 300
            
            requests.post(f"{API_URL}/forecast/energy?current_mw={current_mw}")
            print(f"[{datetime.now().strftime('%H:%M:%S')}] Sent Energy Data: {current_mw:.2f} MW")
        except Exception as e:
            pass # print(f"Energy Simulation Error: {e}")
        time.sleep(7)

def simulate_city_metrics():
    # Base values
    ridership = 5000
    water = 3000
    
    while True:
        try:
            # Simulate daily fluctuations
            ridership_spike = random.uniform(8000, 12000) if random.random() < 0.2 else random.uniform(3000, 7000)
            water_spike = random.uniform(4500, 5500) if random.random() < 0.1 else random.uniform(2500, 3500)
            
            data = {
                "avg_traffic_congestion_pct": random.uniform(30, 90),
                "air_quality_index": random.uniform(20, 200),
                "energy_usage_mw": random.uniform(400, 1000),
                "public_transport_ridership": int(ridership_spike),
                "water_consumption_kl": water_spike
            }
            requests.post(f"{API_URL}/insights/generate", json=data)
            print(f"[{datetime.now().strftime('%H:%M:%S')}] Sent City Metrics (Transport: {int(ridership_spike)}, Water: {water_spike:.0f}kl)")
        except Exception as e:
            pass # print(f"City Metrics Simulation Error: {e}")
        time.sleep(10)

if __name__ == "__main__":
    print("Starting Smart City Sensor Simulator...")
    threading.Thread(target=simulate_traffic, daemon=True).start()
    threading.Thread(target=simulate_energy, daemon=True).start()
    threading.Thread(target=simulate_city_metrics, daemon=True).start()
    
    # Keep main thread alive
    while True:
        time.sleep(1)
