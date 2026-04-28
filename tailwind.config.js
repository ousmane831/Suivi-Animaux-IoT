/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f7f2',
          100: '#d9e8dd',
          200: '#b8d3c1',
          300: '#8db69c',
          400: '#5f9575',
          500: '#4a7c59',
          600: '#3a6348',
          700: '#2f503b',
          800: '#284132',
          900: '#23362c',
        },
        brown: {
          50: '#faf8f6',
          100: '#f3ede8',
          200: '#e6d9cf',
          300: '#d4bdaa',
          400: '#bd9a7f',
          500: '#a87d5e',
          600: '#986b51',
          700: '#7e5644',
          800: '#68483c',
          900: '#563e35',
        },
        alert: {
          danger: '#dc2626',
          warning: '#f59e0b',
          success: '#10b981',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}



