/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        canvas: '#0A0A0B',
        panel: '#111113',
        surface: '#141416',
        hairline: '#262629',
        'ink-primary': '#EDEDEF',
        'ink-muted': '#8E8E93',
        /* Neutralize blue-tinted slate into crisp Linear/Vercel charcoal scale */
        slate: {
          50: '#FAFAFA',
          100: '#EDEDEF',
          200: '#D4D4D8',
          300: '#B4B4BC',
          400: '#8E8E93',
          500: '#6E6E73',
          600: '#52525B',
          700: '#343438',
          800: '#262629',
          850: '#1A1A1D',
          900: '#141416',
          950: '#0A0A0B',
        },
        /* Restrain indigo/purple/violet accents to neutral monochrome zinc */
        indigo: {
          50: '#FAFAFA',
          100: '#F4F4F5',
          200: '#E4E4E7',
          300: '#D4D4D8',
          400: '#A1A1AA',
          500: '#71717A',
          600: '#3F3F46',
          700: '#27272A',
          800: '#1F1F23',
          900: '#18181B',
          950: '#111113',
        },
        /* Keep semantic green restrained (#22C55E) */
        emerald: {
          100: '#DCFCE7',
          200: '#BBF7D0',
          300: '#4ADE80',
          400: '#22C55E',
          500: '#22C55E',
          600: '#16A34A',
          950: '#0D1F14',
        },
        /* Restrained amber (#D97706) */
        amber: {
          100: '#FEF3C7',
          200: '#FDE68A',
          300: '#F59E0B',
          400: '#D97706',
          500: '#D97706',
          950: '#1F170A',
        },
        /* Restrained crimson (#EF4444) */
        rose: {
          100: '#FEE2E2',
          200: '#FECACA',
          300: '#F87171',
          400: '#EF4444',
          500: '#EF4444',
          950: '#210D0D',
        },
        cyan: {
          300: '#D4D4D8',
          400: '#A1A1AA',
          500: '#71717A',
        },
        sky: {
          300: '#D4D4D8',
          400: '#A1A1AA',
          500: '#71717A',
        },
      },
    },
  },
  plugins: [],
};
