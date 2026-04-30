/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#FAFAF7',
        surface: '#FFFFFF',
        ink: {
          50: '#F5F5F0',
          100: '#EDEDE6',
          200: '#D8D8D0',
          300: '#B5B5AA',
          400: '#8A8A80',
          500: '#6B6B62',
          600: '#4D4D45',
          700: '#33332D',
          800: '#1F1F1B',
          900: '#0F0F0D',
        },
        teal: {
          50: '#E6F0EF',
          500: '#137A72',
          600: '#0D5953',
          700: '#0A4540',
          800: '#063632',
        },
        amber: {
          50: '#FBF4E6',
          600: '#9A6B1A',
          700: '#7A5114',
        },
        crimson: {
          50: '#FAEEEE',
          200: '#E8C9C9',
          500: '#A03030',
          600: '#7E2424',
          700: '#5E1A1A',
        },
      },
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        crisp: '0 1px 0 0 rgba(15, 15, 13, 0.04), 0 1px 2px 0 rgba(15, 15, 13, 0.06)',
      },
    },
  },
  plugins: [],
}
