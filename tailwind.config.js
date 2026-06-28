/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          darkest: '#1A2229',
          primary: '#2C3E50',
          accent: '#D08B6A',
          light: '#F5F1EA',
        }
      }
    },
  },
  plugins: [],
}
