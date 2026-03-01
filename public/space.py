# ============================================================
# SPACECRAFT INTERNAL MONITORING SYSTEM
# Onboard Style Display with ML Monitoring
# ============================================================

import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import MinMaxScaler

np.random.seed(42)

# ============================================================
# 1️⃣ TELEMETRY SIMULATION (All Subsystems)
# ============================================================

n = 3000

temperature = np.random.normal(25, 2, n)
voltage = np.random.normal(28, 1, n)
current = np.random.normal(5, 0.5, n)
fuel_level = np.linspace(100, 60, n)
antenna_signal = np.random.normal(90, 3, n)
astronaut_heart = np.random.normal(72, 5, n)
oxygen_level = np.random.normal(21, 0.5, n)

# Inject faults
temperature[2200:] += np.linspace(0, 20, 800)   # Thermal degradation
oxygen_level[2500:] -= 5                        # Oxygen drop

labels = np.zeros(n)
labels[2200:] = 1  # failure zone

data = pd.DataFrame({
    "temperature": temperature,
    "voltage": voltage,
    "current": current,
    "fuel_level": fuel_level,
    "antenna_signal": antenna_signal,
    "astronaut_heart": astronaut_heart,
    "oxygen_level": oxygen_level,
    "label": labels
})

# ============================================================
# 2️⃣ FEATURE SCALING
# ============================================================

features = [col for col in data.columns if col != "label"]

scaler = MinMaxScaler()
data[features] = scaler.fit_transform(data[features])

# ============================================================
# 3️⃣ FAILURE PREDICTION MODEL
# ============================================================

X = data[features]
y = data["label"]

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42)

model = RandomForestClassifier(n_estimators=100)
model.fit(X_train, y_train)

# ============================================================
# 4️⃣ GET LATEST TELEMETRY (Simulated Onboard Status)
# ============================================================

latest_index = -1

raw_temp = round(temperature[latest_index], 2)
raw_volt = round(voltage[latest_index], 2)
raw_curr = round(current[latest_index], 2)
raw_fuel = round(fuel_level[latest_index], 2)
raw_signal = round(antenna_signal[latest_index], 2)
raw_heart = round(astronaut_heart[latest_index], 2)
raw_oxygen = round(oxygen_level[latest_index], 2)

failure_probability = model.predict_proba(
    X.iloc[latest_index].values.reshape(1, -1))[0][1]

if failure_probability > 0.8:
    status = "CRITICAL"
elif failure_probability > 0.5:
    status = "WARNING"
else:
    status = "NORMAL"

# ============================================================
# 5️⃣ ONBOARD MONITORING DISPLAY (Graphical Panel)
# ============================================================

plt.figure(figsize=(8,6))
plt.axis('off')

display_text = f"""
SPACECRAFT INTERNAL MONITORING SYSTEM

Temperature: {raw_temp} °C
Voltage: {raw_volt} V
Current: {raw_curr} A
Fuel Level: {raw_fuel} %
Antenna Signal: {raw_signal} %
Astronaut Heart Rate: {raw_heart} bpm
Oxygen Level: {raw_oxygen} %

Failure Probability: {round(failure_probability,3)}
System Status: {status}
"""

plt.text(0.05, 0.6, display_text, fontsize=12)
plt.title("ONBOARD SYSTEM DISPLAY", fontsize=14)
plt.show()