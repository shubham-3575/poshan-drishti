import numpy as np
import os
import joblib
from xgboost import XGBClassifier
from sklearn.preprocessing import StandardScaler
from imblearn.over_sampling import SMOTE
import warnings
warnings.filterwarnings('ignore')

from app.database.nutrition_data import get_rda

np.random.seed(42)
N = 5000

age = np.random.randint(10, 80, N)
sex = np.random.choice(["male", "female"], N, p=[0.5, 0.5])
weight = np.where(sex == "male", np.random.normal(62, 10, N), np.random.normal(54, 9, N))
weight = np.clip(weight, 30, 120)

cereals    = np.random.normal(6.5, 0.8, N).clip(0, 7)
pulses     = np.random.normal(4.2, 1.5, N).clip(0, 7)
green_veg  = np.random.normal(3.1, 1.8, N).clip(0, 7)
other_veg  = np.random.normal(4.5, 1.5, N).clip(0, 7)
fruits     = np.random.normal(2.8, 1.9, N).clip(0, 7)
dairy      = np.random.normal(3.5, 2.0, N).clip(0, 7)
eggs       = np.random.normal(1.8, 1.5, N).clip(0, 7)
meat_fish  = np.random.normal(1.5, 1.8, N).clip(0, 7)
nuts_seeds = np.random.normal(2.0, 1.6, N).clip(0, 7)
fortified  = np.random.normal(1.2, 1.4, N).clip(0, 7)

f = 1.4 / 7 
iron_intake = (cereals*2.7 + pulses*5.0 + green_veg*8.0 + other_veg*0.6 + fruits*0.4 + dairy*0.2 + eggs*2.1 + meat_fish*1.8 + nuts_seeds*5.0 + fortified*2.5) * f + np.random.normal(0, 2, N)
b12_intake = (dairy*0.5 + eggs*1.3 + meat_fish*1.5 + fortified*0.8) * f + np.random.normal(0, 0.3, N)
vita_intake = (green_veg*150.0 + other_veg*50.0 + fruits*100.0 + dairy*56.0 + eggs*140.0 + meat_fish*44.0 + fortified*150.0) * f + np.random.normal(0, 30, N)
calcium_intake = (cereals*30.0 + pulses*73.0 + green_veg*73.0 + dairy*120.0 + eggs*60.0 + nuts_seeds*90.0 + fortified*120.0) * f + np.random.normal(0, 20, N)
zinc_intake = (cereals*1.5 + pulses*2.8 + green_veg*0.6 + meat_fish*2.0 + nuts_seeds*2.5 + eggs*1.3) * f + np.random.normal(0, 1, N)
folate_intake = (cereals*20.0 + pulses*80.0 + green_veg*80.0 + fruits*20.0 + eggs*44.0 + fortified*30.0) * f + np.random.normal(0, 15, N)

iron_intake    = iron_intake.clip(0)
b12_intake     = b12_intake.clip(0)
vita_intake    = vita_intake.clip(0)
calcium_intake = calcium_intake.clip(0)
zinc_intake    = zinc_intake.clip(0)
folate_intake  = folate_intake.clip(0)

iron_rda    = np.array([get_rda(a, s)[0]["iron"] for a, s in zip(age, sex)])
b12_rda     = np.array([get_rda(a, s)[0]["vitamin_b12"] for a, s in zip(age, sex)])
vita_rda    = np.array([get_rda(a, s)[0]["vitamin_a"] for a, s in zip(age, sex)])
calcium_rda = np.array([get_rda(a, s)[0]["calcium"] for a, s in zip(age, sex)])
zinc_rda    = np.array([get_rda(a, s)[0]["zinc"] for a, s in zip(age, sex)])
folate_rda  = np.array([get_rda(a, s)[0]["folate"] for a, s in zip(age, sex)])

nar_iron    = (iron_intake / iron_rda).clip(0, 2)
nar_b12     = (b12_intake / b12_rda).clip(0, 2)
nar_vita    = (vita_intake / vita_rda).clip(0, 2)
nar_calcium = (calcium_intake / calcium_rda).clip(0, 2)
nar_zinc    = (zinc_intake / zinc_rda).clip(0, 2)
nar_folate  = (folate_intake / folate_rda).clip(0, 2)

DEFICIENCY_THRESHOLD = 0.75
label_iron    = (nar_iron < DEFICIENCY_THRESHOLD).astype(int)
label_b12     = (nar_b12 < DEFICIENCY_THRESHOLD).astype(int)
label_vita    = (nar_vita < DEFICIENCY_THRESHOLD).astype(int)
label_calcium = (nar_calcium < DEFICIENCY_THRESHOLD).astype(int)
label_zinc    = (nar_zinc < DEFICIENCY_THRESHOLD).astype(int)
label_folate  = (nar_folate < DEFICIENCY_THRESHOLD).astype(int)

mar = (nar_iron + nar_b12 + nar_vita + nar_calcium + nar_zinc + nar_folate) / 6
dds = (cereals>0).astype(int) + (pulses>0).astype(int) + (green_veg>0).astype(int) + (other_veg>0).astype(int) + (fruits>0).astype(int) + (dairy>0).astype(int) + (eggs>0).astype(int) + (meat_fish>0).astype(int) + (nuts_seeds>0).astype(int) + (fortified>0).astype(int)

sex_encoded = (sex == "female").astype(int)

X = np.column_stack([
    mar, dds, cereals, pulses, green_veg, other_veg, fruits, dairy, eggs, meat_fish, nuts_seeds, fortified, age, sex_encoded, weight
])

TARGETS = {
    "Iron"       : label_iron,
    "Vitamin_B12": label_b12,
    "Vitamin_A"  : label_vita,
    "Calcium"    : label_calcium,
    "Zinc"       : label_zinc,
    "Folate"     : label_folate,
}

os.makedirs("models", exist_ok=True)

print("Starting training...")
for nutrient, y in TARGETS.items():
    print(f"Training model for {nutrient}...")
    model = XGBClassifier(n_estimators=100, random_state=42, eval_metric='logloss', verbosity=0)
    
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)
    
    smote = SMOTE(random_state=42)
    X_res, y_res = smote.fit_resample(X_scaled, y)
    
    model.fit(X_res, y_res)
    
    joblib.dump(model, f"models/{nutrient}_model.joblib")
    joblib.dump(scaler, f"models/{nutrient}_scaler.joblib")
    print(f"Saved {nutrient} models.")

print("All models generated and saved in /models folder successfully.")
