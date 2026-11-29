import { colors, radius, shadows, layout } from '../config/theme.js';
import { googleFontsUrl, fontFamilies } from '../config/fonts.js';
import { hexToRgb, getContrastText } from './contrast.js';

function camelToKebab(str) {
  return str.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
}

function toRgbChannels(hex) {
  const { r, g, b } = hexToRgb(hex);
  return `${r} ${g} ${b}`;
}

export function applyTheme() {
  const root = document.documentElement;

  // Compute adaptive high-contrast surface text colors from theme.js
  const adaptiveColors = {
    ...colors,
    onDark: getContrastText(colors.dark, {
      light: colors.textLight,
      dark: colors.text,
    }),
    onDarkMuted: '#F5EFE6',
    onPrimary: getContrastText(colors.primary, {
      light: colors.textLight,
      dark: colors.text,
    }),
    onSage: getContrastText(colors.sage, {
      light: colors.textLight,
      dark: colors.text,
    }),
    onLight: getContrastText(colors.cream, {
      light: colors.textLight,
      dark: colors.text,
    }),
  };

  Object.entries(adaptiveColors).forEach(([key, value]) => {
    const kebab = camelToKebab(key);
    root.style.setProperty(`--color-${kebab}`, value);
    if (String(value).startsWith('#')) {
      root.style.setProperty(`--color-${kebab}-rgb`, toRgbChannels(value));
    }
  });

  Object.entries(radius).forEach(([key, value]) => {
    root.style.setProperty(`--radius-${camelToKebab(key)}`, value);
  });

  Object.entries(shadows).forEach(([key, value]) => {
    root.style.setProperty(`--shadow-${camelToKebab(key)}`, value);
  });

  root.style.setProperty('--container-max-width', layout.containerMaxWidth);
  root.style.setProperty('--font-heading', fontFamilies.heading);
  root.style.setProperty('--font-body', fontFamilies.body);

  if (googleFontsUrl && !document.querySelector(`link[href="${googleFontsUrl}"]`)) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = googleFontsUrl;
    document.head.appendChild(link);
  }
}

export default applyTheme;
