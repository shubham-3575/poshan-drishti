import joblib
import numpy as np
import os
from typing import Dict, Any
from app.database.nutrition_data import IFCT_2017, get_rda
from app.schemas import AssessRiskRequest

TARGETS = ["Iron", "Vitamin_B12", "Vitamin_A", "Calcium", "Zinc", "Folate"]

PORTION_MAP = {
    "Small" : 75,
    "Medium": 150,
    "Large" : 250,
}

FREQUENCY_MAP = {
    "Daily"       : 7,
    "4-5x week"   : 4.5,
    "2-3x week"   : 2.5,
    "Once a week" : 1,
    "Rarely"      : 0.25,
}

food_to_group = {
    "rice_cooked": "cereals", "wheat_roti": "cereals",
    "bajra_roti" : "cereals", "jowar_roti": "cereals",
    "poha"       : "cereals", "idli"      : "cereals",
    "toor_dal"   : "pulses",  "moong_dal" : "pulses",
    "chana_dal"  : "pulses",  "rajma"     : "pulses",
    "black_chana": "pulses",
    "spinach"    : "green_veg","methi_leaves": "green_veg",
    "drumstick_leaves": "green_veg",
    "carrot"     : "other_veg","tomato"    : "other_veg",
    "potato"     : "other_veg","onion"     : "other_veg",
    "bitter_gourd": "other_veg",
    "banana"     : "fruits",  "guava"     : "fruits",
    "papaya"     : "fruits",  "orange"    : "fruits",
    "mango"      : "fruits",  "amla"      : "fruits",
    "milk_cow"   : "dairy",   "curd"      : "dairy",
    "paneer"     : "dairy",   "buttermilk": "dairy",
    "egg_whole"  : "eggs",
    "chicken"    : "meat_fish","fish_rohu": "meat_fish",
    "mutton"     : "meat_fish",
    "groundnuts" : "nuts_seeds","sesame_seeds": "nuts_seeds",
    "almonds"    : "nuts_seeds","walnuts"  : "nuts_seeds",
    "fortified_milk": "fortified","fortified_rice": "fortified",
}

loaded_models = {}
loaded_scalers = {}

def load_models_if_needed():
    models_dir = os.path.join(os.path.dirname(__file__), "..", "..", "models")
    for nutrient in TARGETS:
        if nutrient not in loaded_models:
            model_path = os.path.join(models_dir, f"{nutrient}_model.joblib")
            scaler_path = os.path.join(models_dir, f"{nutrient}_scaler.joblib")
            try:
                loaded_models[nutrient] = joblib.load(model_path)
                loaded_scalers[nutrient] = joblib.load(scaler_path)
            except Exception as e:
                pass # Silent pass if models not dragged in yet

def predict_risks(request: AssessRiskRequest) -> Dict[str, Any]:
    load_models_if_needed()
    
    nutrients = {"iron": 0, "vitamin_b12": 0, "vitamin_a": 0,
                 "calcium": 0, "zinc": 0, "folate": 0}

    for item in request.food_log:
        food      = item.food
        freq      = FREQUENCY_MAP.get(item.frequency, 1)
        portion_g = PORTION_MAP.get(item.portion, 150)

        if food not in IFCT_2017:
            continue

        factor = (freq / 7) * (portion_g / 100)
        for nut in nutrients:
            nutrients[nut] += IFCT_2017[food][nut] * factor

    rda, _ = get_rda(request.age, request.sex)

    nar = {nut: min(nutrients[nut] / rda[nut], 2.0) for nut in nutrients}
    mar = sum(nar.values()) / len(nar)
    dds = len(set(item.food for item in request.food_log))

    food_groups = {
        "cereals"   : 0, "pulses"    : 0, "green_veg" : 0,
        "other_veg" : 0, "fruits"    : 0, "dairy"     : 0,
        "eggs"      : 0, "meat_fish" : 0, "nuts_seeds": 0,
        "fortified" : 0,
    }

    for item in request.food_log:
        freq  = FREQUENCY_MAP.get(item.frequency, 1)
        group = food_to_group.get(item.food)
        if group:
            food_groups[group] += freq

    food_groups = {k: min(v, 7) for k, v in food_groups.items()}
    sex_encoded = 1 if request.sex.lower() == "female" else 0

    feature_vector = np.array([[
        mar, dds,
        food_groups["cereals"],   food_groups["pulses"],
        food_groups["green_veg"], food_groups["other_veg"],
        food_groups["fruits"],    food_groups["dairy"],
        food_groups["eggs"],      food_groups["meat_fish"],
        food_groups["nuts_seeds"],food_groups["fortified"],
        request.age, sex_encoded, request.weight
    ]])

    risk_levels = {
        "Low"     : (0.00, 0.35),
        "Moderate": (0.35, 0.65),
        "High"    : (0.65, 1.00),
    }

    report = {}
    for nutrient_name in TARGETS:
        if nutrient_name in loaded_models and nutrient_name in loaded_scalers:
            model = loaded_models[nutrient_name]
            scaler = loaded_scalers[nutrient_name]
            
            X_scaled = scaler.transform(feature_vector)
            prob = float(model.predict_proba(X_scaled)[0][1])

            risk = "Low"
            for level, (lo, hi) in risk_levels.items():
                if lo <= prob < hi:
                    risk = level
            
            report[nutrient_name] = {"probability": prob, "risk": risk}
        else:
            report[nutrient_name] = {"probability": 0.0, "risk": "Model Not Loaded"}

    return report
