import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, Ellipse

fig, ax = plt.subplots(figsize=(15, 12))
ax.set_xlim(0, 15)
ax.set_ylim(0, 12)
ax.axis('off')
fig.patch.set_facecolor('white')

def draw_ellipse(ax, cx, cy, w, h, label, fs=8.5):
    e = Ellipse((cx, cy), w, h, linewidth=1.3, edgecolor='#336699',
                facecolor='white', zorder=3)
    ax.add_patch(e)
    ax.text(cx, cy, label, ha='center', va='center', fontsize=fs, zorder=4)

def stick_figure(ax, cx, cy, label):
    head = plt.Circle((cx, cy+0.5), 0.16, color='white', ec='black', lw=1.3, zorder=4)
    ax.add_patch(head)
    ax.plot([cx, cx], [cy+0.34, cy+0.0], 'k-', lw=1.3, zorder=4)
    ax.plot([cx-0.25, cx+0.25], [cy+0.18, cy+0.18], 'k-', lw=1.3, zorder=4)
    ax.plot([cx, cx-0.2], [cy+0.0, cy-0.35], 'k-', lw=1.3, zorder=4)
    ax.plot([cx, cx+0.2], [cy+0.0, cy-0.35], 'k-', lw=1.3, zorder=4)
    ax.text(cx, cy-0.6, label, ha='center', va='center', fontsize=9, fontweight='bold')

# ─── SYSTEM BOUNDARY ──────────────────────────────────────────────────────────
sys_box = FancyBboxPatch((3.0, 0.8), 9.2, 10.5, boxstyle="square,pad=0.0",
                          linewidth=2.0, edgecolor='black', facecolor='#fafafa',
                          zorder=1, linestyle='-')
ax.add_patch(sys_box)
ax.text(7.6, 11.05, 'NutriSense AI System', ha='center', va='center',
        fontsize=11, fontweight='bold', zorder=4)

# ─── ACTORS ────────────────────────────────────────────────────────────────────
stick_figure(ax, 1.2, 8.0, 'Guest\nUser')
stick_figure(ax, 1.2, 3.5, 'Registered\nUser')
stick_figure(ax, 13.8, 6.0, 'System')

# ─── USE CASES (Left column — accessible to both) ─────────────────────────────
uc_left = [
    (5.8, 10.3, 'Browse Food Categories'),
    (5.8,  9.2, 'Log Food Items'),
    (5.8,  8.1, 'Assess Nutritional Risk'),
    (5.8,  7.0, 'View Risk Results'),
    (5.8,  5.9, 'Get Food Swap Suggestions'),
    (5.8,  4.8, 'View Nutritional Alternatives'),
]

for cx, cy, lbl in uc_left:
    draw_ellipse(ax, cx, cy, 3.5, 0.7, lbl)

# ─── USE CASES (Right column — registered only + system) ──────────────────────
uc_right = [
    (10.0, 10.3, 'Register Account'),
    (10.0,  9.2, 'Login to Account'),
    (10.0,  8.1, 'Reset Password (OTP)'),
    (10.0,  7.0, 'Save Assessment History'),
    (10.0,  5.9, 'View Past Assessments'),
    (10.0,  4.8, 'Migrate Guest Data'),
    (10.0,  3.7, 'Update Profile'),
    (10.0,  2.6, 'Logout'),
]

for cx, cy, lbl in uc_right:
    draw_ellipse(ax, cx, cy, 3.4, 0.7, lbl)

# ─── GUEST USER CONNECTIONS (to left column only) ─────────────────────────────
for cx, cy, lbl in uc_left:
    ax.plot([1.65, cx - 1.75], [8.0, cy], 'k-', lw=0.8, zorder=2)

# ─── REGISTERED USER CONNECTIONS (to left AND right columns) ──────────────────
for cx, cy, lbl in uc_left:
    ax.plot([1.65, cx - 1.75], [3.5, cy], 'k-', lw=0.8, zorder=2)

for cx, cy, lbl in uc_right:
    ax.plot([1.65, cx - 1.7], [3.5, cy], 'k-', lw=0.8, zorder=2)

# ─── SYSTEM CONNECTIONS (dashed, to assessment/save/OTP) ──────────────────────
system_connected = [8.1, 7.0, 5.9, 4.8]  # Assess, Save, View Past, Migrate
for cy in system_connected:
    ax.plot([13.35, 10.0 + 1.7], [6.0, cy], 'k--', lw=0.8, zorder=2)
# Also connect to left-side risk processing
ax.plot([13.35, 5.8 + 1.75], [6.0, 8.1], 'k--', lw=0.8, zorder=2)
ax.plot([13.35, 5.8 + 1.75], [6.0, 5.9], 'k--', lw=0.8, zorder=2)

plt.tight_layout()
plt.savefig('C:/Users/HP/Desktop/ProjectNutri/use_case_diagram.png',
            dpi=180, bbox_inches='tight', facecolor='white')
print("Use Case diagram saved successfully!")
