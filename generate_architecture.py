import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch

fig, ax = plt.subplots(1, 1, figsize=(20, 10))
ax.set_xlim(0, 20)
ax.set_ylim(0, 10)
ax.axis('off')
fig.patch.set_facecolor('white')

def draw_box(ax, x, y, w, h, label, fontsize=9, bold=False, color='white', border='black', lw=1.2):
    box = FancyBboxPatch((x, y), w, h,
                         boxstyle="round,pad=0.05",
                         linewidth=lw, edgecolor=border,
                         facecolor=color, zorder=3)
    ax.add_patch(box)
    weight = 'bold' if bold else 'normal'
    ax.text(x + w/2, y + h/2, label, ha='center', va='center',
            fontsize=fontsize, fontweight=weight, zorder=4, wrap=True)

def draw_arrow(ax, x1, y1, x2, y2, color='black', lw=1.2, style='->', label='', label_offset=(0,0.15)):
    ax.annotate('', xy=(x2, y2), xytext=(x1, y1),
                arrowprops=dict(arrowstyle=style, color=color, lw=lw), zorder=5)
    if label:
        mx, my = (x1+x2)/2 + label_offset[0], (y1+y2)/2 + label_offset[1]
        ax.text(mx, my, label, ha='center', va='bottom', fontsize=7.5, color='black', zorder=6)

# ─── USER ────────────────────────────────────────────────────────────────────
user_circle = plt.Circle((0.95, 6.3), 0.28, color='white', ec='black', lw=1.5, zorder=4)
ax.add_patch(user_circle)
ax.plot([0.95, 0.95], [6.02, 5.65], color='black', lw=1.5, zorder=4)
ax.plot([0.95, 0.70], [5.85, 5.55], color='black', lw=1.5, zorder=4)
ax.plot([0.95, 1.20], [5.85, 5.55], color='black', lw=1.5, zorder=4)
ax.text(0.95, 5.35, 'User', ha='center', va='center', fontsize=9, fontweight='bold')


# ─── FRONTEND LAYER BOX (big container) ──────────────────────────────────────
frontend_box = FancyBboxPatch((1.7, 3.5), 3.2, 4.5,
                               boxstyle="round,pad=0.1",
                               linewidth=2, edgecolor='black',
                               facecolor='#f0f4ff', zorder=2)
ax.add_patch(frontend_box)
ax.text(3.3, 7.75, 'Frontend Layer', ha='center', va='center',
        fontsize=10, fontweight='bold', zorder=4)

# Frontend inner boxes
draw_box(ax, 1.95, 6.7, 2.7, 0.65, 'Login / Register', fontsize=8.5)
draw_box(ax, 1.95, 5.75, 2.7, 0.65, 'Assessment Screen', fontsize=8.5)
draw_box(ax, 1.95, 4.8,  2.7, 0.65, 'Dashboard Screen', fontsize=8.5)
draw_box(ax, 1.95, 3.85, 2.7, 0.65, 'Profile Screen', fontsize=8.5)

# ─── BACKEND LAYER BOX (big container) ───────────────────────────────────────
backend_box = FancyBboxPatch((6.0, 1.5), 12.0, 7.0,
                              boxstyle="round,pad=0.1",
                              linewidth=2, edgecolor='black',
                              facecolor='#f9f9f9', zorder=2)
ax.add_patch(backend_box)
ax.text(12.0, 8.25, 'Backend Layer  (FastAPI)', ha='center', va='center',
        fontsize=10, fontweight='bold', zorder=4)

# Backend inner boxes
draw_box(ax, 6.3,  6.3,  2.4, 0.7, 'Auth Service\n(JWT + bcrypt + OTP)', fontsize=7.5)
draw_box(ax, 6.3,  5.0,  2.4, 0.7, 'API Controller', fontsize=8.5, bold=True)
draw_box(ax, 9.3,  5.0,  2.5, 0.7, 'Food Log Processor\n(IFCT 2017)', fontsize=7.5)
draw_box(ax, 9.3,  3.5,  2.5, 0.7, 'NAR / MAR / DDS\nCalculator', fontsize=7.5)
draw_box(ax, 12.4, 3.5,  2.5, 0.7, 'ML Risk Engine\n(XGBoost × 6)', fontsize=7.5)
draw_box(ax, 15.3, 5.0,  2.4, 0.7, 'Food Swap\nRecommender', fontsize=7.5)
draw_box(ax, 15.3, 3.5,  2.4, 0.7, 'Alternatives\nEngine', fontsize=7.5)
draw_box(ax, 15.3, 2.0,  2.4, 0.7, 'Response\nBuilder', fontsize=8.5, bold=True, color='#e8f5e9')

# ─── DATA / EXTERNAL (cloud-style boxes below, dashed border) ────────────────
draw_box(ax, 6.5,  0.1, 2.5, 0.75, 'IFCT 2017 Database', fontsize=8, color='#fffbe6', border='gray')
draw_box(ax, 9.5,  0.1, 2.3, 0.75, 'SQLite Database', fontsize=8, color='#fffbe6', border='gray')
draw_box(ax, 12.5, 0.1, 2.3, 0.75, 'Email Service (OTP)', fontsize=8, color='#fffbe6', border='gray')

# ─── ARROWS ──────────────────────────────────────────────────────────────────
# User → Frontend
draw_arrow(ax, 1.35, 5.85, 1.7, 5.85)

# Frontend → API Controller
draw_arrow(ax, 4.9, 5.35, 6.3, 5.35, label='Request')

# Auth Service ↔ API Controller
draw_arrow(ax, 7.5, 6.3, 7.5, 5.7)

# API Controller → Food Log Processor
draw_arrow(ax, 8.7, 5.35, 9.3, 5.35)

# Food Log Processor → NAR/MAR Calculator
draw_arrow(ax, 10.55, 5.0, 10.55, 4.2)

# NAR/MAR → ML Risk Engine
draw_arrow(ax, 11.8, 3.85, 12.4, 3.85)

# ML Risk Engine → Food Swap Recommender
draw_arrow(ax, 14.9, 4.1, 15.3, 5.1)

# ML Risk Engine → Alternatives Engine
draw_arrow(ax, 14.9, 3.7, 15.3, 3.7)

# Food Swap → Response Builder
draw_arrow(ax, 16.5, 5.0, 16.5, 2.7)

# Alternatives → Response Builder
draw_arrow(ax, 16.5, 3.5, 16.5, 2.7)

# IFCT DB → Food Log Processor (dashed)
ax.annotate('', xy=(10.55, 1.5), xytext=(7.75, 0.85),
            arrowprops=dict(arrowstyle='->', color='gray', lw=1.0, linestyle='dashed'), zorder=5)

# SQLite DB → API Controller (dashed)
ax.annotate('', xy=(7.5, 1.5), xytext=(10.65, 0.85),
            arrowprops=dict(arrowstyle='->', color='gray', lw=1.0, linestyle='dashed'), zorder=5)

# Email → Auth Service (dashed)
ax.annotate('', xy=(7.5, 6.3), xytext=(13.65, 0.85),
            arrowprops=dict(arrowstyle='->', color='gray', lw=1.0, linestyle='dashed'), zorder=5)

# Response Builder → Frontend (return arrow, curved below)
ax.annotate('', xy=(4.9, 4.5), xytext=(15.3, 2.35),
            arrowprops=dict(arrowstyle='->', color='#1a73e8', lw=1.8,
                            connectionstyle='arc3,rad=0.35'), zorder=5)
ax.text(10.1, 1.35, 'Response', ha='center', va='center',
        fontsize=8, color='#1a73e8', fontstyle='italic', zorder=6)

plt.tight_layout()
plt.savefig('C:/Users/HP/Desktop/ProjectNutri/architecture_diagram_final.png',
            dpi=180, bbox_inches='tight', facecolor='white')
print("Architecture diagram saved successfully!")
plt.show()
