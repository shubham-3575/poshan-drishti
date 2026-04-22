import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch

fig, ax = plt.subplots(figsize=(14, 14))
ax.set_xlim(0, 14)
ax.set_ylim(0, 14)
ax.axis('off')
fig.patch.set_facecolor('white')

def draw_class(ax, x, y, w, title, attrs, methods=None, row_h=0.38):
    total_rows = len(attrs) + (len(methods) if methods else 0)
    total_h = total_rows * row_h + 0.5

    # Title bar
    tb = FancyBboxPatch((x, y + total_rows * row_h), w, 0.5,
                         boxstyle="square,pad=0.0", lw=1.8,
                         edgecolor='black', facecolor='#cce5ff', zorder=3)
    ax.add_patch(tb)
    # Class icon circle
    ci = plt.Circle((x + 0.3, y + total_rows * row_h + 0.25), 0.13,
                     color='#4a90d9', ec='black', lw=1, zorder=5)
    ax.add_patch(ci)
    ax.text(x + w/2, y + total_rows * row_h + 0.25, title,
            ha='center', va='center', fontsize=10, fontweight='bold', zorder=4)

    # Attribute rows
    for i, attr in enumerate(attrs):
        ry = y + (len(attrs) - 1 - i) * row_h
        if methods:
            ry += len(methods) * row_h
        rect = FancyBboxPatch((x, ry), w, row_h,
                               boxstyle="square,pad=0.0", lw=1,
                               edgecolor='black', facecolor='white', zorder=3)
        ax.add_patch(rect)
        ax.text(x + 0.15, ry + row_h/2, attr, ha='left', va='center',
                fontsize=8, fontfamily='monospace', zorder=4)

    # Method rows (if any)
    if methods:
        for i, m in enumerate(methods):
            ry = y + (len(methods) - 1 - i) * row_h
            rect = FancyBboxPatch((x, ry), w, row_h,
                                   boxstyle="square,pad=0.0", lw=1,
                                   edgecolor='black', facecolor='#f0f0f0', zorder=3)
            ax.add_patch(rect)
            ax.text(x + 0.15, ry + row_h/2, m, ha='left', va='center',
                    fontsize=8, fontfamily='monospace', color='#333', zorder=4)

    return total_h

# ─── USER CLASS (top center) ──────────────────────────────────────────────────
user_attrs = [
    'o id: Integer (PK)',
    'o email: String',
    'o full_name: String',
    'o hashed_password: String',
    'o age: Integer',
    'o sex: String',
    'o weight: Float',
    'o budget: Float',
    'o is_verified: Boolean',
    'o reset_code: String',
    'o reset_code_expiry: DateTime',
    'o created_at: DateTime',
]
draw_class(ax, 4.5, 10.0, 5.0, 'User', user_attrs)

# ─── ASSESSMENT CLASS (middle left) ───────────────────────────────────────────
assess_attrs = [
    'o id: Integer (PK)',
    'o user_id: Integer (FK)',
    'o overall_score: Float',
    'o timestamp: DateTime',
]
draw_class(ax, 0.5, 5.5, 4.5, 'Assessment', assess_attrs)

# ─── ASSESSMENT NUTRIENT CLASS (bottom left) ──────────────────────────────────
an_attrs = [
    'o id: Integer (PK)',
    'o assessment_id: Integer (FK)',
    'o nutrient_name: String',
    'o probability: Float',
    'o risk_level: String',
]
draw_class(ax, 0.5, 1.5, 4.5, 'AssessmentNutrient', an_attrs)

# ─── FOOD ITEM CLASS (middle right) ──────────────────────────────────────────
food_attrs = [
    'o food: String',
    'o frequency: String',
    'o portion: String',
]
draw_class(ax, 9.0, 5.5, 4.5, 'FoodItem', food_attrs)

# ─── RELATIONSHIPS ────────────────────────────────────────────────────────────

# User → Assessment (1 to *)
ax.annotate('', xy=(2.75, 7.52), xytext=(5.5, 10.0),
            arrowprops=dict(arrowstyle='->', color='black', lw=1.5), zorder=5)
ax.text(3.5, 9.0, 'submits', ha='center', va='center', fontsize=8.5,
        fontstyle='italic', color='#333', zorder=6)
ax.text(5.3, 9.75, '1', fontsize=10, fontweight='bold', zorder=6)
ax.text(2.9, 7.65, '*', fontsize=12, fontweight='bold', zorder=6)

# Assessment → AssessmentNutrient (1 to *)
ax.annotate('', xy=(2.75, 3.9), xytext=(2.75, 5.5),
            arrowprops=dict(arrowstyle='->', color='black', lw=1.5), zorder=5)
ax.text(3.3, 4.7, 'contains', ha='center', va='center', fontsize=8.5,
        fontstyle='italic', color='#333', zorder=6)
ax.text(2.9, 5.35, '1', fontsize=10, fontweight='bold', zorder=6)
ax.text(2.9, 4.05, '*', fontsize=12, fontweight='bold', zorder=6)

# User → FoodItem (submits food log, dashed)
ax.annotate('', xy=(11.25, 6.86), xytext=(9.0, 10.0),
            arrowprops=dict(arrowstyle='->', color='black', lw=1.3,
                            linestyle='dashed'), zorder=5)
ax.text(10.7, 8.5, 'logs', ha='center', va='center', fontsize=8.5,
        fontstyle='italic', color='#333', zorder=6)
ax.text(8.85, 9.75, '1', fontsize=10, fontweight='bold', zorder=6)
ax.text(11.0, 7.0, '*', fontsize=12, fontweight='bold', zorder=6)

# Assessment ←→ FoodItem (processed by, dashed)
ax.plot([5.0, 9.0], [6.5, 6.5], 'k--', lw=1.2, zorder=2)
ax.text(7.0, 6.7, 'processed from', ha='center', va='center', fontsize=8.5,
        fontstyle='italic', color='#333', zorder=6)

plt.tight_layout()
plt.savefig('C:/Users/HP/Desktop/ProjectNutri/class_diagram.png',
            dpi=180, bbox_inches='tight', facecolor='white')
print("Class diagram saved successfully!")
