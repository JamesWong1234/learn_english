/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#2D5F4A',
          light: '#3A7A5F',
          dark: '#1E4030',
        },
        cream: {
          DEFAULT: '#F5F0E8',
          light: '#FAF8F3',
          dark: '#E8E0D0',
        },
        amber: {
          DEFAULT: '#D4A853',
          light: '#E0BE7A',
          dark: '#B8903F',
        },
        brick: {
          DEFAULT: '#C17B6B',
          light: '#D49A8D',
          dark: '#A5604F',
        },
        slate: {
          DEFAULT: '#8FA5B2',
          light: '#A8BAC4',
          dark: '#6F8A9A',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'serif'],
        body: ['"Source Sans Pro"', 'sans-serif'],
        serif: ['"Noto Serif SC"', 'serif'],
      },
    },
  },
  plugins: [],
}
