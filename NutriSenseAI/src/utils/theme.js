export const colors = {
  background: '#F9FAFB',      // Light gray background
  surface: '#FFFFFF',         // White cards
  surfaceHighlight: '#F3F4F6',// Slightly darker gray for alternate backgrounds
  primary: '#16A34A',         // Emerald 600 - appealing green
  primaryDark: '#15803D',     // Emerald 700
  secondary: '#3B82F6',       // Blue 500
  accent: '#F43F5E',          // Rose 500
  text: '#111827',            // Gray 900 - nearly black
  textLight: '#6B7280',       // Gray 500 - for subtitles
  border: '#E5E7EB',          // Gray 200
  success: '#22C55E',         // Green 500
  successLight: '#DCFCE7',    // Green 100 for pastel backgrounds
  warning: '#F59E0B',         // Amber 500
  warningLight: '#FEF3C7',    // Amber 100
  danger: '#EF4444',          // Red 500
  dangerLight: '#FEE2E2',     // Red 100
  infoLight: '#EFF6FF',       // Blue 50
};

export const spacing = {
  xs: 4,
  s: 8,
  m: 16,
  l: 24,
  xl: 32,
  xxl: 48,
};

export const typography = {
  h1: {
    fontSize: 32,
    fontWeight: 'bold',
    color: colors.text,
  },
  h2: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
  },
  h3: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
  },
  body: {
    fontSize: 16,
    color: colors.text,
  },
  bodySmall: {
    fontSize: 14,
    color: colors.textLight,
  },
  label: {
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontWeight: 'bold',
    color: colors.textLight,
  }
};
