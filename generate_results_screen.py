import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
from matplotlib.patches import FancyBboxPatch, Rectangle
import numpy as np

fig, ax = plt.subplots(figsize=(5, 10))
ax.set_xlim(0, 5)
ax.set_ylim(0, 10)
ax.axis('off')
fig.patch.set_facecolor('#0d1117')

# Phone frame
phone = FancyBboxPatch((0.15, 0.15), 4.7, 9.7, boxstyle="round,pad=0.15",
                        linewidth=2, edgecolor='#333', facecolor='#0d1117', zorder=1)
ax.add_patch(phone)

# Status bar
ax.text(0.5, 9.6, '9:41', fontsize=8, color='white', fontweight='bold', zorder=4)
ax.text(4.5, 9.6, '87%', fontsize=8, color='white', ha='right', zorder=4)

# Header
ax.text(2.5, 9.15, 'Risk Assessment Results', fontsize=12, color='white',
        ha='center', fontweight='bold', zorder=4)

# Overall Score Card
score_bg = FancyBboxPatch((0.35, 8.0), 4.3, 0.95, boxstyle="round,pad=0.08",
                           lw=0, facecolor='#1a1f2e', zorder=2)
ax.add_patch(score_bg)
ax.text(2.5, 8.7, 'Overall Risk Score', fontsize=9, color='#8b949e',
        ha='center', zorder=4)
ax.text(2.5, 8.28, '0.47  —  Moderate Risk', fontsize=13, color='#f0883e',
        ha='center', fontweight='bold', zorder=4)

# ─── 6 NUTRIENT CARDS ─────────────────────────────────────────────────────────
nutrients = [
    ("Iron", 0.72, "High", "#f85149", "⚠"),
    ("Vitamin B12", 0.58, "Moderate", "#f0883e", "◐"),
    ("Vitamin A", 0.31, "Low", "#3fb950", "✓"),
    ("Calcium", 0.44, "Moderate", "#f0883e", "◐"),
    ("Zinc", 0.68, "High", "#f85149", "⚠"),
    ("Folate", 0.22, "Low", "#3fb950", "✓"),
]

card_y_start = 7.6
card_h = 1.05
card_gap = 0.12

for i, (name, prob, level, color, icon) in enumerate(nutrients):
    y = card_y_start - i * (card_h + card_gap)
    
    # Card background
    card = FancyBboxPatch((0.35, y), 4.3, card_h, boxstyle="round,pad=0.08",
                           lw=0, facecolor='#161b22', zorder=2)
    ax.add_patch(card)
    
    # Left color stripe
    stripe = Rectangle((0.35, y), 0.08, card_h, facecolor=color, zorder=3)
    ax.add_patch(stripe)
    
    # Nutrient name
    ax.text(0.65, y + 0.72, name, fontsize=10, color='white',
            fontweight='bold', va='center', zorder=4)
    
    # Risk level badge
    badge = FancyBboxPatch((3.3, y + 0.6), 1.2, 0.32, boxstyle="round,pad=0.05",
                            lw=0, facecolor=color + '33', zorder=3)
    ax.add_patch(badge)
    ax.text(3.9, y + 0.76, level, fontsize=8, color=color,
            ha='center', va='center', fontweight='bold', zorder=4)
    
    # Probability text
    ax.text(0.65, y + 0.35, f'Deficiency Probability: {prob:.0%}', fontsize=8,
            color='#8b949e', va='center', zorder=4)
    
    # Progress bar background
    bar_bg = FancyBboxPatch((0.65, y + 0.08), 3.85, 0.15, boxstyle="round,pad=0.02",
                             lw=0, facecolor='#21262d', zorder=3)
    ax.add_patch(bar_bg)
    
    # Progress bar fill
    bar_w = 3.85 * prob
    bar_fill = FancyBboxPatch((0.65, y + 0.08), bar_w, 0.15, boxstyle="round,pad=0.02",
                               lw=0, facecolor=color, zorder=3)
    ax.add_patch(bar_fill)

# Legend at bottom
ax.text(2.5, 0.65, '● Low (0–35%)    ● Moderate (35–65%)    ● High (65–100%)',
        fontsize=7, color='#8b949e', ha='center', zorder=4)

# Color dots for legend
ax.plot(1.05, 0.66, 'o', color='#3fb950', markersize=4, zorder=4)
ax.plot(2.15, 0.66, 'o', color='#f0883e', markersize=4, zorder=4)
ax.plot(3.45, 0.66, 'o', color='#f85149', markersize=4, zorder=4)

plt.tight_layout()
plt.savefig('C:/Users/HP/Desktop/ProjectNutri/results_screen_output.png',
            dpi=200, bbox_inches='tight', facecolor='#0d1117')
print("Results screen mockup saved!")
