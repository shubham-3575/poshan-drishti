import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch

fig, ax = plt.subplots(figsize=(18, 14))
ax.set_xlim(0, 18)
ax.set_ylim(0, 14)
ax.axis('off')
fig.patch.set_facecolor('white')

def draw_rect(ax, x, y, w, h, label, color='#e8e8e8', border='black', fs=8.5, bold=False):
    box = FancyBboxPatch((x, y), w, h, boxstyle="square,pad=0.0",
                         linewidth=1.3, edgecolor=border, facecolor=color, zorder=3)
    ax.add_patch(box)
    ax.text(x+w/2, y+h/2, label, ha='center', va='center',
            fontsize=fs, fontweight='bold' if bold else 'normal', zorder=4)

def flow(ax, x1, y1, x2, y2, label='', offset=(0, 0.18), color='black', lw=1.3):
    ax.annotate('', xy=(x2, y2), xytext=(x1, y1),
                arrowprops=dict(arrowstyle='->', color=color, lw=lw), zorder=5)
    if label:
        mx = (x1+x2)/2 + offset[0]
        my = (y1+y2)/2 + offset[1]
        ax.text(mx, my, label, ha='center', va='center', fontsize=7.5,
                color='#222', fontweight='bold', zorder=6,
                bbox=dict(fc='white', ec='none', pad=1.5))

# ═══════════════════════════════════════════════════════════════════════════════
# FRONTEND BOUNDARY
# ═══════════════════════════════════════════════════════════════════════════════
fb = FancyBboxPatch((0.5, 8.0), 4.5, 5.2, boxstyle="square,pad=0.0",
                     linewidth=2, edgecolor='black', facecolor='#f5f5f5',
                     linestyle='-', zorder=1)
ax.add_patch(fb)
ax.text(2.75, 13.0, 'Frontend (React Native)', ha='center', va='center',
        fontsize=10, fontweight='bold', zorder=4)

draw_rect(ax, 0.8, 11.5, 3.8, 0.7, 'React Native App', fs=9, color='#cce5ff')

# ═══════════════════════════════════════════════════════════════════════════════
# BACKEND BOUNDARY
# ═══════════════════════════════════════════════════════════════════════════════
bb = FancyBboxPatch((5.8, 0.5), 11.5, 12.7, boxstyle="square,pad=0.0",
                     linewidth=2, edgecolor='black', facecolor='#fafafa',
                     linestyle='-', zorder=1)
ax.add_patch(bb)
ax.text(11.55, 13.0, 'Python Backend Logic (FastAPI)', ha='center', va='center',
        fontsize=10, fontweight='bold', zorder=4)

# ═══════════════════════════════════════════════════════════════════════════════
# STEP 1: Frontend → API Controller
# ═══════════════════════════════════════════════════════════════════════════════
draw_rect(ax, 6.2, 11.5, 3.0, 0.7, 'FastAPI Controller', fs=9, color='#d4edda', bold=True)
flow(ax, 4.6, 11.85, 6.2, 11.85, label='1. Submit Food Log')

# ═══════════════════════════════════════════════════════════════════════════════
# STEP 2: API Controller → Food Log Processor
# ═══════════════════════════════════════════════════════════════════════════════
draw_rect(ax, 10.5, 11.5, 3.0, 0.7, 'Food Log Processor', fs=8.5, color='#e8e8e8')
flow(ax, 9.2, 11.85, 10.5, 11.85, label='2. Parse Food Data')

# ═══════════════════════════════════════════════════════════════════════════════
# STEP 3: Food Log Processor → IFCT 2017 DB
# ═══════════════════════════════════════════════════════════════════════════════
draw_rect(ax, 14.5, 11.5, 2.5, 0.7, 'IFCT 2017\nDatabase', fs=8, color='#fffbe6')
flow(ax, 13.5, 11.85, 14.5, 11.85, label='3. Lookup\nNutrients')

# ═══════════════════════════════════════════════════════════════════════════════
# STEP 4: Return nutrient values → NAR/MAR Calculator
# ═══════════════════════════════════════════════════════════════════════════════
draw_rect(ax, 10.5, 9.5, 3.0, 0.7, 'NAR / MAR / DDS\nCalculator', fs=8, color='#e8e8e8')
flow(ax, 14.5, 11.5, 12.0, 10.2, label='4. Return Nutrient Values')

# ═══════════════════════════════════════════════════════════════════════════════
# STEP 5: NAR/MAR → ML Risk Engine
# ═══════════════════════════════════════════════════════════════════════════════
draw_rect(ax, 10.5, 7.5, 3.0, 0.7, 'ML Risk Engine\n(XGBoost x 6)', fs=8, color='#cce5ff', bold=True)
flow(ax, 12.0, 9.5, 12.0, 8.2, label='5. Feature Vector')

# ═══════════════════════════════════════════════════════════════════════════════
# ML Models store
# ═══════════════════════════════════════════════════════════════════════════════
draw_rect(ax, 14.5, 7.8, 2.5, 0.7, 'ML Model Files\n(.joblib)', fs=7.5, color='#fffbe6')
flow(ax, 14.5, 8.15, 13.5, 8.0, label='Load Models', offset=(-0.2, 0.2))

# ═══════════════════════════════════════════════════════════════════════════════
# STEP 6: ML Risk Engine → Food Swap Recommender
# ═══════════════════════════════════════════════════════════════════════════════
draw_rect(ax, 6.2, 5.5, 3.0, 0.7, 'Food Swap\nRecommender', fs=8.5, color='#e8e8e8')
flow(ax, 10.5, 7.7, 8.0, 6.2, label='6. Risk Results')

# ═══════════════════════════════════════════════════════════════════════════════
# STEP 7: ML Risk Engine → Alternatives Engine
# ═══════════════════════════════════════════════════════════════════════════════
draw_rect(ax, 10.5, 5.5, 3.0, 0.7, 'Alternatives\nEngine', fs=8.5, color='#e8e8e8')
flow(ax, 12.0, 7.5, 12.0, 6.2, label='7. Compute\nAlternatives')

# ═══════════════════════════════════════════════════════════════════════════════
# STEP 8: Both → Response Builder
# ═══════════════════════════════════════════════════════════════════════════════
draw_rect(ax, 10.5, 3.5, 3.0, 0.7, 'Response Builder', fs=9, color='#d4edda', bold=True)
flow(ax, 8.0, 5.5, 11.0, 4.2, label='8. Swap Data')
flow(ax, 12.0, 5.5, 12.0, 4.2, label='')

# ═══════════════════════════════════════════════════════════════════════════════
# STEP 9: Save to SQLite
# ═══════════════════════════════════════════════════════════════════════════════
draw_rect(ax, 14.5, 3.5, 2.5, 0.7, 'SQLite\nDatabase', fs=8.5, color='#fffbe6')
flow(ax, 13.5, 3.85, 14.5, 3.85, label='9. Persist\nResults')

# ═══════════════════════════════════════════════════════════════════════════════
# STEP 10: Auth path
# ═══════════════════════════════════════════════════════════════════════════════
draw_rect(ax, 6.2, 9.5, 3.0, 0.7, 'Auth Service\n(JWT + bcrypt)', fs=8, color='#e8e8e8')
flow(ax, 7.7, 11.5, 7.7, 10.2, label='Auth\nRequest')

# Email Service
draw_rect(ax, 6.2, 7.5, 3.0, 0.7, 'Email Service\n(OTP Dispatch)', fs=8, color='#fffbe6')
flow(ax, 7.7, 9.5, 7.7, 8.2, label='OTP Code')

# ═══════════════════════════════════════════════════════════════════════════════
# STEP 10: Response Builder → Frontend (return)
# ═══════════════════════════════════════════════════════════════════════════════
draw_rect(ax, 0.8, 9.0, 3.8, 0.7, 'Display Results\n& Recommendations', fs=8, color='#cce5ff')
flow(ax, 10.5, 3.85, 2.7, 9.0, label='10. JSON Response', color='#1a73e8', lw=2.0)

# ═══════════════════════════════════════════════════════════════════════════════
# STEP 11: Dashboard history (dashed)
# ═══════════════════════════════════════════════════════════════════════════════
flow(ax, 14.5, 3.5, 2.7, 8.5, label='11. Load History\n(Dashboard)', color='gray', lw=1.0)

plt.tight_layout()
plt.savefig('C:/Users/HP/Desktop/ProjectNutri/control_flow_diagram.png',
            dpi=180, bbox_inches='tight', facecolor='white')
print("Control Flow Diagram saved successfully!")
