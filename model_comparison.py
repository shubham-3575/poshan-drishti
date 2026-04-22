import numpy as np
import matplotlib.pyplot as plt
from xgboost import XGBClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score
from imblearn.over_sampling import SMOTE
import warnings, sys
warnings.filterwarnings('ignore')

sys.path.insert(0, 'Backend')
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

for arr in [iron_intake, b12_intake, vita_intake, calcium_intake, zinc_intake, folate_intake]:
    arr[arr < 0] = 0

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

X = np.column_stack([mar, dds, cereals, pulses, green_veg, other_veg, fruits, dairy, eggs, meat_fish, nuts_seeds, fortified, age, sex_encoded, weight])

TARGETS = {
    "Iron": label_iron, "Vitamin B12": label_b12, "Vitamin A": label_vita,
    "Calcium": label_calcium, "Zinc": label_zinc, "Folate": label_folate,
}

models_dict = {
    "Logistic Regression": LogisticRegression(max_iter=1000, random_state=42),
    "Random Forest": RandomForestClassifier(n_estimators=100, random_state=42),
    "XGBoost": XGBClassifier(n_estimators=100, random_state=42, eval_metric='logloss', verbosity=0),
}

results = {m: {"accuracy": [], "precision": [], "recall": [], "f1": []} for m in models_dict}

for nutrient, y in TARGETS.items():
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    scaler = StandardScaler()
    X_train_s = scaler.fit_transform(X_train)
    X_test_s = scaler.transform(X_test)
    smote = SMOTE(random_state=42)
    X_res, y_res = smote.fit_resample(X_train_s, y_train)

    for model_name, model_cls in models_dict.items():
        import copy
        model = copy.deepcopy(model_cls)
        model.fit(X_res, y_res)
        y_pred = model.predict(X_test_s)
        results[model_name]["accuracy"].append(accuracy_score(y_test, y_pred))
        results[model_name]["precision"].append(precision_score(y_test, y_pred, zero_division=0))
        results[model_name]["recall"].append(recall_score(y_test, y_pred, zero_division=0))
        results[model_name]["f1"].append(f1_score(y_test, y_pred, zero_division=0))

# Print table
nutrients = list(TARGETS.keys())
print("\n" + "="*85)
print(f"{'Metric':<12} {'Model':<22} " + " ".join([f"{n:>12}" for n in nutrients]) + f"  {'Avg':>8}")
print("="*85)
for metric in ["accuracy", "precision", "recall", "f1"]:
    for model_name in models_dict:
        vals = results[model_name][metric]
        avg = np.mean(vals)
        row = f"{metric:<12} {model_name:<22} " + " ".join([f"{v:>12.4f}" for v in vals]) + f"  {avg:>8.4f}"
        print(row)
    print("-"*85)

# ═══════════════════════════════════════════════════════════════════════════════
# CHART 1: Grouped Bar Chart — Accuracy Comparison
# ═══════════════════════════════════════════════════════════════════════════════
fig, ax = plt.subplots(figsize=(12, 6))
x = np.arange(len(nutrients))
width = 0.25
colors = ['#e74c3c', '#3498db', '#2ecc71']

for i, (model_name, color) in enumerate(zip(models_dict, colors)):
    vals = [v * 100 for v in results[model_name]["accuracy"]]
    bars = ax.bar(x + i*width, vals, width, label=model_name, color=color, edgecolor='white', linewidth=0.5)
    for bar, v in zip(bars, vals):
        ax.text(bar.get_x() + bar.get_width()/2, bar.get_height() + 0.5,
                f'{v:.1f}%', ha='center', va='bottom', fontsize=7.5, fontweight='bold')

ax.set_xlabel('Micronutrient', fontsize=11, fontweight='bold')
ax.set_ylabel('Accuracy (%)', fontsize=11, fontweight='bold')
ax.set_title('Model Accuracy Comparison Across Micronutrients', fontsize=13, fontweight='bold')
ax.set_xticks(x + width)
ax.set_xticklabels(nutrients, fontsize=9)
ax.set_ylim(0, 110)
ax.legend(fontsize=10, loc='upper right')
ax.grid(axis='y', alpha=0.3)
plt.tight_layout()
plt.savefig('C:/Users/HP/Desktop/ProjectNutri/model_accuracy_comparison.png', dpi=180, bbox_inches='tight')
print("\nAccuracy comparison chart saved!")

# ═══════════════════════════════════════════════════════════════════════════════
# CHART 2: F1-Score Comparison
# ═══════════════════════════════════════════════════════════════════════════════
fig2, ax2 = plt.subplots(figsize=(12, 6))

for i, (model_name, color) in enumerate(zip(models_dict, colors)):
    vals = [v * 100 for v in results[model_name]["f1"]]
    bars = ax2.bar(x + i*width, vals, width, label=model_name, color=color, edgecolor='white', linewidth=0.5)
    for bar, v in zip(bars, vals):
        ax2.text(bar.get_x() + bar.get_width()/2, bar.get_height() + 0.5,
                f'{v:.1f}%', ha='center', va='bottom', fontsize=7.5, fontweight='bold')

ax2.set_xlabel('Micronutrient', fontsize=11, fontweight='bold')
ax2.set_ylabel('F1-Score (%)', fontsize=11, fontweight='bold')
ax2.set_title('Model F1-Score Comparison Across Micronutrients', fontsize=13, fontweight='bold')
ax2.set_xticks(x + width)
ax2.set_xticklabels(nutrients, fontsize=9)
ax2.set_ylim(0, 110)
ax2.legend(fontsize=10, loc='upper right')
ax2.grid(axis='y', alpha=0.3)
plt.tight_layout()
plt.savefig('C:/Users/HP/Desktop/ProjectNutri/model_f1_comparison.png', dpi=180, bbox_inches='tight')
print("F1-Score comparison chart saved!")

# ═══════════════════════════════════════════════════════════════════════════════
# CHART 3: Overall Average Comparison (horizontal bar)
# ═══════════════════════════════════════════════════════════════════════════════
fig3, ax3 = plt.subplots(figsize=(10, 5))
metrics = ['Accuracy', 'Precision', 'Recall', 'F1-Score']
metric_keys = ['accuracy', 'precision', 'recall', 'f1']
y_pos = np.arange(len(metrics))
bar_h = 0.22

for i, (model_name, color) in enumerate(zip(models_dict, colors)):
    avgs = [np.mean(results[model_name][mk]) * 100 for mk in metric_keys]
    bars = ax3.barh(y_pos + i*bar_h, avgs, bar_h, label=model_name, color=color, edgecolor='white')
    for bar, v in zip(bars, avgs):
        ax3.text(bar.get_width() + 0.5, bar.get_y() + bar.get_height()/2,
                f'{v:.1f}%', ha='left', va='center', fontsize=8.5, fontweight='bold')

ax3.set_xlabel('Score (%)', fontsize=11, fontweight='bold')
ax3.set_title('Overall Average Performance Comparison', fontsize=13, fontweight='bold')
ax3.set_yticks(y_pos + bar_h)
ax3.set_yticklabels(metrics, fontsize=10)
ax3.set_xlim(0, 110)
ax3.legend(fontsize=10, loc='lower right')
ax3.grid(axis='x', alpha=0.3)
plt.tight_layout()
plt.savefig('C:/Users/HP/Desktop/ProjectNutri/model_overall_comparison.png', dpi=180, bbox_inches='tight')
print("Overall comparison chart saved!")
print("\nAll charts generated successfully!")
