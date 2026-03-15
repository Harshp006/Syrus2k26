"""
SolSense Ultra — ML Model Training Script (v3)
==============================================
Advanced solar Intelligence training script.
Includes latitude, tilt angle, and seasonal solar altitude variations.

Features: 
- temperature (°C)
- cloud_coverage (%)
- humidity (%)
- panel_capacity (kW)
- panel_efficiency (%)
- latitude (degrees)
- tilt_angle (degrees)
- day_of_year (1-365)

Target: 
- solar_output (kW)

This model allows for finding the optimal tilt angle by iterating through angles 
and finding the one that yields the highest predicted output.
"""

import pandas as pd
import numpy as np
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.model_selection import train_test_split
import joblib
import os

# Ultra v5 Physics Parameters
NUM_SAMPLES = 100000 # Increased for higher precision
MODEL_PATH = "solar_model.pkl"

def generate_synthetic_data():
    print(f"Generating {NUM_SAMPLES} samples for SolSense Ultra v5 physics...")
    
    # Core Features
    temp = np.random.uniform(10, 45, NUM_SAMPLES)
    clouds = np.random.uniform(0, 100, NUM_SAMPLES)
    humidity = np.random.uniform(30, 95, NUM_SAMPLES)
    
    # System Features (Strictly linear scaling ranges)
    # Capacity up to 1000kW (Commercial scale)
    panel_capacity = np.random.uniform(1, 1000, NUM_SAMPLES)
    # Efficiency 10% to 40% (Next-gen tandem cells)
    panel_efficiency = np.random.uniform(10, 40, NUM_SAMPLES)
    
    latitude = np.random.uniform(8, 37, NUM_SAMPLES) # India range
    tilt_angle = np.random.uniform(0, 50, NUM_SAMPLES)
    day_of_year = np.random.randint(1, 366, NUM_SAMPLES)

    # V5 Enhanced Physics Model
    # ---------------------------
    # Efficiency multiplier (Linearized around 20%)
    eff_multiplier = panel_efficiency / 20.0
    
    # Capacity multiplier (Strictly linear)
    capacity_multiplier = panel_capacity
    
    # Atmospheric losses
    cloud_loss = (clouds / 100) * 0.8
    humidity_loss = (humidity / 100) * 0.12
    
    # Thermal Loss Logic: Temperature increases beyond 25C reduce output
    # (Approximating -0.4% per deg C)
    panel_temp_loss = np.maximum(0, (temp + (100 - clouds) * 0.1 - 25) * 0.004)
    
    # Angle Factor: Performance drops as tilt deviates from latitude
    angle_factor = np.cos(np.radians(np.abs(latitude - tilt_angle)))
    angle_factor = np.maximum(0.5, angle_factor) # Minimum 50% gain even at bad angles
    
    # Performance Ratio (Randomized professional range)
    performance_ratio = np.random.uniform(0.75, 0.93, NUM_SAMPLES)

    # Core Output Formula (Strictly multiplicative for perfect linearity)
    solar_output = (
        capacity_multiplier 
        * eff_multiplier 
        * (1.0 - cloud_loss) 
        * (1.0 - humidity_loss) 
        * (1.0 - panel_temp_loss) 
        * angle_factor 
        * performance_ratio
        * np.random.uniform(0.99, 1.01, NUM_SAMPLES) # 1% noise
    )
    # Output is kW
    solar_output = np.maximum(0, solar_output)

    # Target 2: Optimal Tilt (Geographic + Seasonality approximation)
    seasonal_offset = 15 * np.cos(2 * np.pi * (day_of_year - 172) / 365)
    optimal_tilt = latitude + seasonal_offset
    optimal_tilt = np.clip(optimal_tilt, 0, 60)

    data = {
        "temperature": temp,
        "clouds": clouds,
        "humidity": humidity,
        "panelCapacity": panel_capacity,
        "panelEfficiency": panel_efficiency,
        "latitude": latitude,
        "tiltAngle": tilt_angle,
        "dayOfYear": day_of_year,
        "solarOutput": solar_output,
        "optimalTilt": optimal_tilt
    }
    
    return pd.DataFrame(data)

def train_model():
    df = generate_synthetic_data()
    
    X = df[["temperature", "clouds", "humidity", "panelCapacity", "panelEfficiency", "latitude", "tiltAngle", "dayOfYear"]]
    y = df[["solarOutput", "optimalTilt"]]
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.1, random_state=42)
    
    # Gradient Boosting for higher precision on linear ranges and fewer plateaus
    print("Training SolSense Ultra v5 Multi-Output Gradient Boosting Regressor...")
    from sklearn.multioutput import MultiOutputRegressor
    
    model = MultiOutputRegressor(GradientBoostingRegressor(
        n_estimators=300,
        learning_rate=0.1,
        max_depth=6,
        random_state=42
    ))
    
    model.fit(X_train, y_train)
    
    score = model.score(X_test, y_test)
    print(f"Model V5 R2 Score: {score:.5f}")
    
    joblib.dump(model, MODEL_PATH)
    print(f"Model saved to {MODEL_PATH}")

if __name__ == "__main__":
    train_model()
