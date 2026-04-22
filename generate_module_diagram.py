import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch

fig, ax = plt.subplots(1, 1, figsize=(14, 16))
ax.set_xlim(0, 14)
ax.set_ylim(0, 16)
ax.axis('off')
fig.patch.set_facecolor('white')

def draw_module(ax, x, y, w, h, label, sublabel='', fontsize=9, color='#cce5ff', border='#336699', lw=1.5):
    box = FancyBboxPatch((x, y), w, h,
                         boxstyle="round,pad=0.1",
                         linewidth=lw, edgecolor=border,
                         facecolor=color, zorder=3)
    ax.add_patch(box)
    if sublabel:
        ax.text(x + w/2, y + h/2 + 0.12, label, ha='center', va='center',
                fontsize=fontsize, fontweight='bold', zorder=4)
        ax.text(x + w/2, y + h/2 - 0.18, sublabel, ha='center', va='center',
                fontsize=7.5, style='italic', color='#333333', zorder=4)
    else:
        ax.text(x + w/2, y + h/2, label, ha='center', va='center',
                fontsize=fontsize, fontweight='bold', zorder=4)

def arrow(ax, x1, y1, x2, y2, label='', lw=1.3, color='black', style='->',
          conn='arc3,rad=0.0', label_side='right'):
    ax.annotate('', xy=(x2, y2), xytext=(x1, y1),
                arrowprops=dict(arrowstyle=style, color=color, lw=lw,
                                connectionstyle=conn), zorder=5)
    if label:
        mx = (x1 + x2) / 2
        my = (y1 + y2) / 2
        offset = 0.22 if label_side == 'right' else -0.22
        ax.text(mx + offset, my, label, ha='center', va='center',
                fontsize=7.5, color='#222222', zorder=6,
                bbox=dict(fc='white', ec='none', pad=1))

# ─── MODULES ─────────────────────────────────────────────────────────────────

# 1. API CONTROLLER MODULE (top center)
draw_module(ax, 4.5, 14.2, 5.0, 0.9, 'API CONTROLLER MODULE')

# 2. AUTH MODULE (left branch)
draw_module(ax, 0.5, 11.8, 3.8, 0.9, 'AUTHENTICATION MODULE', '(JWT + bcrypt + OTP)')

# 3. FOOD LOG PROCESSING MODULE
draw_module(ax, 4.5, 11.8, 5.0, 0.9, 'FOOD LOG PROCESSING MODULE', '(IFCT 2017 Mapping)')

# 4. NAR/MAR/DDS MODULE
draw_module(ax, 4.5, 9.6, 5.0, 0.9, 'NAR / MAR / DDS', 'COMPUTATION MODULE')

# 5. ML RISK ASSESSMENT MODULE
draw_module(ax, 4.5, 7.4, 5.0, 0.9, 'ML RISK ASSESSMENT MODULE', '(XGBoost × 6 Classifiers)')

# 6. FOOD SWAP RECOMMENDER (left)
draw_module(ax, 0.5, 5.0, 3.8, 0.9, 'FOOD SWAP RECOMMENDER', '(Budget-Aware Engine)')

# 7. NUTRITIONAL ALTERNATIVES (center)
draw_module(ax, 4.8, 5.0, 3.8, 0.9, 'ALTERNATIVES MODULE', '(Similarity Scoring)')

# 8. ASSESSMENT HISTORY (right)
draw_module(ax, 9.2, 5.0, 3.8, 0.9, 'ASSESSMENT HISTORY MODULE', '(SQLite Storage)')

# 9. RESPONSE BUILDER (bottom center)
draw_module(ax, 4.5, 2.8, 5.0, 0.9, 'RESPONSE BUILDER MODULE', color='#d4edda', border='#28a745')

# ─── ARROWS ──────────────────────────────────────────────────────────────────

# API Controller → Auth Module
arrow(ax, 4.5, 14.65, 4.3, 12.7, label='Auth Request', label_side='left')

# API Controller → Food Log Processing
arrow(ax, 7.0, 14.2, 7.0, 12.7, label='Food Log Data')

# Food Log Processing → NAR/MAR/DDS
arrow(ax, 7.0, 11.8, 7.0, 10.5, label='Nutrient Values')

# NAR/MAR/DDS → ML Risk Assessment
arrow(ax, 7.0, 9.6, 7.0, 8.3, label='Feature Vector')

# ML Risk Engine → Food Swap Recommender
arrow(ax, 5.5, 7.4, 2.4, 5.9, label='Risk Results')

# ML Risk Engine → Alternatives Module
arrow(ax, 7.0, 7.4, 6.7, 5.9, label='')

# ML Risk Engine → Assessment History
arrow(ax, 8.5, 7.4, 10.2, 5.9, label='Risk Data')

# Food Swap → Response Builder
arrow(ax, 2.4, 5.0, 5.5, 3.7, label='Swap Recommendations')

# Alternatives → Response Builder
arrow(ax, 6.7, 5.0, 6.7, 3.7, label='')

# Assessment History → Response Builder  
arrow(ax, 10.2, 5.0, 8.5, 3.7, label='History Data')

# Response Builder → API Controller (return, dashed)
ax.annotate('', xy=(9.5, 14.65), xytext=(9.5, 3.25),
            arrowprops=dict(arrowstyle='->', color='#336699', lw=1.5,
                            linestyle='dashed',
                            connectionstyle='arc3,rad=0.0'), zorder=5)
ax.text(10.2, 9.0, 'JSON\nResponse', ha='center', va='center',
        fontsize=8, color='#336699', fontstyle='italic')

# Auth → Response Builder (dashed)
ax.annotate('', xy=(2.4, 3.25), xytext=(2.4, 11.8),
            arrowprops=dict(arrowstyle='->', color='#777777', lw=1.0,
                            linestyle='dashed',
                            connectionstyle='arc3,rad=0.0'), zorder=5)
ax.text(1.6, 7.5, 'Token /\nAuth Data', ha='center', va='center',
        fontsize=7.5, color='#555555', fontstyle='italic')
arrow(ax, 2.4, 2.8, 5.5, 3.05, label='')

plt.tight_layout(pad=1.0)
plt.savefig('C:/Users/HP/Desktop/ProjectNutri/module_connectivity_diagram.png',
            dpi=180, bbox_inches='tight', facecolor='white')
print("Module connectivity diagram saved successfully!")
