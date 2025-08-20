// event-management-frontend/tailwind.config.js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'primary': '#2563eb',
        'primary-hover': '#1d4ed8',
        'background': '#f1f5f9',
        'surface': '#ffffff',
        'text-primary': '#1e293b',
        'text-secondary': '#475569',
        'border-color': '#e2e8f0',
      },
      fontSize: {
        '10xl': '10rem',
        '12xl': '12rem',
        '15xl': '15rem',
      }
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/line-clamp'), // <-- ADD THIS LINE
  ],
}