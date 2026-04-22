import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, Ellipse, FancyArrow

fig, ax = plt.subplots(figsize=(18, 13))
ax.set_xlim(0, 18)
ax.set_ylim(0, 13)
ax.axis('off')
fig.patch.set_facecolor('white')

def draw_rect(ax, x, y, w, h, label, color='#e8e8e8', border='black', fs=8.5, bold=False, sublabel=''):
    box = FancyBboxPatch((x, y), w, h, boxstyle="square,pad=0.0",
                         linewidth=1.3, edgecolor=border, facecolor=color, zorder=3)
    ax.add_patch(box)
    if sublabel:
        ax.text(x+w/2, y+h/2+0.15, label, ha='center', va='center',
                fontsize=fs, fontweight='bold' if bold else 'normal', zorder=4)
        ax.text(x+w/2, y+h/2-0.15, sublabel, ha='center', va='center',
                fontsize=7, fontstyle='italic', color='#444', zorder=4)
    else:
        ax.text(x+w/2, y+h/2, label, ha='center', va='center',
                fontsize=fs, fontweight='bold' if bold else 'normal', zorder=4)

def draw_ext(ax, cx, cy, w, h, label, fs=9):
    e = Ellipse((cx, cy), w, h, linewidth=1.5, edgecolor='black', facecolor='white', zorder=3)
    ax.add_patch(e)
    ax.text(cx, cy, label, ha='center', va='center', fontsize=fs, zorder=4)

def draw_store(ax, x, y, w, h, label, fs=8):
    # Simple parallel lines data store
    ax.plot([x, x+w], [y+h, y+h], 'k-', lw=1.5, zorder=3)
    ax.plot([x, x+w], [y, y], 'k-', lw=1.5, zorder=3)
    ax.plot([x, x], [y, y+h], 'k-', lw=0.8, zorder=3)
    rect = FancyBboxPatch((x, y), w, h, boxstyle="square,pad=0.0",
                           lw=0, facecolor='#fffbe6', zorder=2)
    ax.add_patch(rect)
    ax.text(x+w/2, y+h/2, label, ha='center', va='center', fontsize=fs, zorder=4)

def flow(ax, x1, y1, x2, y2, label='', offset=(0, 0.15), color='black', lw=1.2, ls='-'):
    ax.annotate('', xy=(x2, y2), xytext=(x1, y1),
                arrowprops=dict(arrowstyle='->', color=color, lw=lw, linestyle=ls), zorder=5)
    if label:
        mx = (x1+x2)/2 + offset[0]
        my = (y1+y2)/2 + offset[1]
        ax.text(mx, my, label, ha='center', va='center', fontsize=7.5,
                color='#222', zorder=6, bbox=dict(fc='white', ec='none', pad=1.5))

# ═══════════════════════════════════════════════════════════════════════════════
# EXTERNAL ENTITIES
# ═══════════════════════════════════════════════════════════════════════════════
draw_ext(ax, 1.5, 7.0, 2.2, 1.2, 'User', fs=10)
draw_ext(ax, 1.5, 3.0, 2.2, 1.0, 'Food Log\nInput', fs=8)

# ═══════════════════════════════════════════════════════════════════════════════
# CLIENT-SIDE PROCESSING (Frontend boundary)
# ═══════════════════════════════════════════════════════════════════════════════
fb = FancyBboxPatch((3.5, 5.0), 3.5, 4.5, boxstyle="square,pad=0.0",
                     linewidth=2, edgecolor='black', facecolor='#f5f5f5',
                     linestyle='--', zorder=1)
ax.add_patch(fb)
ax.text(5.25, 9.3, 'Frontend (React Native)', ha='center', va='center',
        fontsize=9.5, fontweight='bold', zorder=4)

draw_rect(ax, 3.8, 8.0, 3.0, 0.7, 'Auth Screen', fs=8.5)
draw_rect(ax, 3.8, 7.0, 3.0, 0.7, 'Assessment Screen', fs=8.5)
draw_rect(ax, 3.8, 6.0, 3.0, 0.7, 'Results Screen', fs=8.5)
draw_rect(ax, 3.8, 5.2, 3.0, 0.7, 'Dashboard Screen', fs=8.5)

# ═══════════════════════════════════════════════════════════════════════════════
# BACKEND PROCESSING (large boundary)
# ═══════════════════════════════════════════════════════════════════════════════
bb = FancyBboxPatch((7.8, 1.5), 9.5, 9.5, boxstyle="square,pad=0.0",
                     linewidth=2, edgecolor='black', facecolor='#fafafa',
                     linestyle='-', zorder=1)
ax.add_patch(bb)
ax.text(12.55, 10.8, 'Backend Processing (FastAPI)', ha='center', va='center',
        fontsize=9.5, fontweight='bold', zorder=4)

# Backend modules
draw_rect(ax, 8.2, 9.2, 2.8, 0.7, 'API Controller', fs=8.5, bold=True, color='#d4edda')
draw_rect(ax, 8.2, 7.8, 2.8, 0.7, 'Auth Service', fs=8.5, sublabel='JWT + bcrypt')
draw_rect(ax, 11.6, 9.2, 2.8, 0.7, 'Food Log Processor', fs=8.5, sublabel='IFCT 2017 Mapping')
draw_rect(ax, 11.6, 7.8, 2.8, 0.7, 'NAR / MAR / DDS\nComputation', fs=8)
draw_rect(ax, 11.6, 6.2, 2.8, 0.7, 'ML Risk Engine', fs=8.5, sublabel='XGBoost x 6', color='#cce5ff')

# Downstream modules
draw_rect(ax, 8.2, 4.5, 2.8, 0.7, 'Food Swap\nRecommender', fs=8, sublabel='Budget-Aware')
draw_rect(ax, 11.6, 4.5, 2.8, 0.7, 'Alternatives\nEngine', fs=8, sublabel='Similarity Scoring')
draw_rect(ax, 14.8, 6.2, 2.2, 0.7, 'Response\nBuilder', fs=8.5, bold=True, color='#d4edda')

# ═══════════════════════════════════════════════════════════════════════════════
# DATA STORES
# ═══════════════════════════════════════════════════════════════════════════════
draw_store(ax, 14.8, 9.2, 2.2, 0.6, 'IFCT 2017\nDatabase', fs=7.5)
draw_store(ax, 14.8, 7.9, 2.2, 0.6, 'ML Model\nFiles (.joblib)', fs=7.5)
draw_store(ax, 8.2, 2.2, 2.8, 0.6, 'SQLite\nDatabase', fs=8)
draw_store(ax, 14.8, 4.5, 2.2, 0.6, 'Email Service\n(SMTP)', fs=7.5)

# ═══════════════════════════════════════════════════════════════════════════════
# DATA FLOWS
# ═══════════════════════════════════════════════════════════════════════════════

# User → Frontend
flow(ax, 2.6, 7.0, 3.8, 7.35, label='Food Log &\nProfile Data')
flow(ax, 1.5, 3.5, 1.5, 6.4, label='Selects\nFoods', offset=(-0.5, 0))

# Frontend → API Controller
flow(ax, 6.8, 8.35, 8.2, 9.35, label='HTTP Request')

# API Controller → Auth Service
flow(ax, 9.6, 9.2, 9.6, 8.5, label='')

# API Controller → Food Log Processor
flow(ax, 11.0, 9.55, 11.6, 9.55, label='Food Data')

# Food Log Processor → NAR/MAR
flow(ax, 13.0, 9.2, 13.0, 8.5, label='Nutrient\nValues')

# NAR/MAR → ML Risk Engine
flow(ax, 13.0, 7.8, 13.0, 6.9, label='Feature\nVector')

# ML Risk → Food Swap Recommender
flow(ax, 11.6, 6.4, 9.6, 5.2, label='Risk Results')

# ML Risk → Alternatives Engine
flow(ax, 13.0, 6.2, 13.0, 5.2, label='')

# Food Swap → Response Builder
flow(ax, 11.0, 4.85, 14.8, 6.35, label='Swap\nData')

# Alternatives → Response Builder
flow(ax, 14.4, 4.85, 14.8, 6.35, label='')

# IFCT DB → Food Log Processor
flow(ax, 14.8, 9.5, 14.4, 9.5, label='', ls='--')

# ML Files → ML Risk Engine
flow(ax, 14.8, 8.1, 14.4, 6.7, label='', ls='--')

# Auth → Email Service
flow(ax, 9.6, 7.8, 14.8, 4.85, label='OTP\nDispatch', ls='--')

# Response Builder → Frontend (return)
flow(ax, 14.8, 6.9, 6.8, 6.35, label='JSON Response', color='#1a73e8', lw=1.8)

# Auth → SQLite
flow(ax, 9.6, 4.5, 9.6, 2.8, label='Save\nAssessment', ls='--')

# API Controller → SQLite
flow(ax, 8.5, 9.2, 8.5, 2.8, label='', ls='--')

plt.tight_layout()
plt.savefig('C:/Users/HP/Desktop/ProjectNutri/data_flow_diagram.png',
            dpi=180, bbox_inches='tight', facecolor='white')
print("Data Flow Diagram saved successfully!")
