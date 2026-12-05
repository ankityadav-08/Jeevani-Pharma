/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#effaf8', 100: '#d5f3ee', 200: '#aee6dc', 300: '#7cd2c5',
          400: '#47b8a9', 500: '#239c8d', 600: '#187e74', 700: '#16665f',
          800: '#15524e', 900: '#0f3f3c',
        },
        mint: {
          50: '#f0f9f4', 100: '#dcf1e5', 200: '#bbe3cd', 300: '#8fcfae',
          400: '#5fb48b', 500: '#3d9a72', 600: '#2d7c5a', 700: '#27634a',
        },
        mist: '#e8f3f8',
        ink: { DEFAULT: '#14283c', soft: '#4a5f73', faint: '#7b8da0' },
        surface: { DEFAULT: '#ffffff', tint: '#f0f7fb', line: '#d9e7ec' },
        alert: { 50: '#fff6ec', 500: '#c46a0a', 700: '#8f4a05' },
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Figtree', 'system-ui', 'sans-serif'],
      },
      borderRadius: { card: '1.5rem', control: '0.75rem' },
      boxShadow: {
        card: '0 1px 2px rgba(15,63,60,.06), 0 8px 24px -12px rgba(15,63,60,.18)',
        lift: '0 2px 4px rgba(15,63,60,.08), 0 22px 44px -18px rgba(15,63,60,.32)',
      },
      keyframes: {
        rise: {
          '0%': { opacity: '0', transform: 'translateY(18px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: { rise: 'rise .8s cubic-bezier(.2,.7,.2,1) both' },
    },
  },
  plugins: [],
}
