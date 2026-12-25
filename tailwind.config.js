/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#EEF5FF',
          100: '#DCEAFF',
          500: '#1769D2',
          600: '#1256AE',
          900: '#0B2545',
        },
        mint: { 500: '#16A36A', 600: '#138758' },
        ink: '#172B4D',
        muted: '#5E6C84',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
