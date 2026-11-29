export const colors = {
  primary: '#B76545', // Brand
  primaryHover: '#9E5336',
  primaryLight: '#F3E3DC',
  dark: '#352820', // Ink
  darkSoft: '#4A392F',
  sage: '#687458', // Sage
  cream: '#FAF7F0', // Canvas
  creamDark: '#F0EAE0',
  accent: '#E2B89B',
  accentSoft: '#F6EAE1',
  surface: '#FFFFFF',
  border: '#E7E0D6', // Border
  borderDark: '#D4C9BA',
  muted: '#7B6D63',
  text: '#352820', // Ink
  textSecondary: '#5D4F46',
  textLight: '#FFFFFF',
  success: '#477653', // Success
  successBg: '#E6F0E9',
  warning: '#B78235', // Warning
  warningBg: '#F8EFE0',
  danger: '#B94A48', // Error
  dangerBg: '#F8E6E6',
};

export const radius = {
  none: '0px',
  sm: '0.5rem',
  md: '0.75rem',
  lg: '1rem',
  xl: '1.25rem',
  pill: '9999px',
};

export const shadows = {
  none: 'none',
  sm: '0 2px 6px rgba(53, 40, 32, 0.05)',
  md: '0 8px 20px rgba(53, 40, 32, 0.08)',
  lg: '0 14px 36px rgba(53, 40, 32, 0.14)',
  floating: '0 8px 24px rgba(183, 101, 69, 0.32)',
};

export const spacing = {
  sectionY: '4.5rem',
  sectionYMobile: '3rem',
  containerPadding: '1.25rem',
};

export const layout = {
  containerMaxWidth: '1280px',
  topBarHeight: '36px',
  headerHeight: '76px',
  navHeight: '48px',
};

export const zIndex = {
  base: 1,
  dropdown: 30,
  sticky: 40,
  floating: 45,
  overlay: 50,
  modal: 60,
};

export const theme = {
  colors,
  radius,
  shadows,
  spacing,
  layout,
  zIndex,
};

export default theme;
