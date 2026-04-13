/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/app/**/*.{js,ts,jsx,tsx}', './src/components/**/*.{js,ts,jsx,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#e6f4f4',
          100: '#c0e3e3',
          400: '#4db1b1',
          500: '#2da3a3',
          600: '#1a8080',
          700: '#0f5c5c',
          800: '#0a3d3d',
          900: '#051f1f',
          DEFAULT: '#0f5c5c',
        },
        accent: {
          400: '#e8a84a',
          500: '#c9974c',
          600: '#b07d38',
          DEFAULT: '#c9974c',
        },
        dark: {
          bg: '#080D19',
          surface: '#0F1626',
          surface2: '#182035',
          border: '#2A3347',
          text: '#E8EDF5',
          muted: '#8892A4',
        },
      },
    },
  },
  plugins: [],
};
