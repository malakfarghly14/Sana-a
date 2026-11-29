import { radius, shadows, spacing } from './src/config/theme.js';
import { fontFamilies, fontSizes } from './src/config/fonts.js';

function withOpacity(varName) {
  return `rgb(var(--color-${varName}-rgb) / <alpha-value>)`;
}

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: withOpacity('primary'),
          primaryHover: withOpacity('primary-hover'),
          primaryLight: withOpacity('primary-light'),
          dark: withOpacity('dark'),
          darkSoft: withOpacity('dark-soft'),
          sage: withOpacity('sage'),
          cream: withOpacity('cream'),
          creamDark: withOpacity('cream-dark'),
          accent: withOpacity('accent'),
          accentSoft: withOpacity('accent-soft'),
          surface: withOpacity('surface'),
          border: withOpacity('border'),
          borderDark: withOpacity('border-dark'),
          muted: withOpacity('muted'),
          text: withOpacity('text'),
          textSecondary: withOpacity('text-secondary'),
          textLight: withOpacity('text-light'),
          onDark: withOpacity('on-dark'),
          onDarkMuted: withOpacity('on-dark-muted'),
          onPrimary: withOpacity('on-primary'),
          onSage: withOpacity('on-sage'),
          onLight: withOpacity('on-light'),
          success: withOpacity('success'),
          successBg: withOpacity('success-bg'),
          warning: withOpacity('warning'),
          warningBg: withOpacity('warning-bg'),
          danger: withOpacity('danger'),
          dangerBg: withOpacity('danger-bg'),
        },
      },
      fontFamily: {
        heading: fontFamilies.heading.split(','),
        body: fontFamilies.body.split(','),
        latin: fontFamilies.latin.split(','),
      },
      fontSize: fontSizes,
      borderRadius: {
        sm: radius.sm,
        md: radius.md,
        lg: radius.lg,
        xl: radius.xl,
        pill: radius.pill,
      },
      boxShadow: {
        sm: shadows.sm,
        md: shadows.md,
        lg: shadows.lg,
        floating: shadows.floating,
      },
      spacing: {
        section: spacing.sectionY,
        sectionMobile: spacing.sectionYMobile,
      },
      maxWidth: {
        container: 'var(--container-max-width)',
      },
    },
  },
  plugins: [],
};
