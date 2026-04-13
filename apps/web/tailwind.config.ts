import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['var(--font-jakarta)', 'system-ui', 'sans-serif'],
        sans:  ['var(--font-jakarta)', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Coral-orange primary — #FF5A5A → #FF8B5A → #FFA95A range
        forest: {
          50:  '#fff4ee',
          100: '#ffe8d6',
          200: '#ffd0ad',
          300: '#ffaf78',
          400: '#ff8b5a',   // #FF8B5A
          500: '#ff6e38',
          600: '#ff5a5a',   // #FF5A5A
          700: '#e63a38',
          800: '#bf2020',
          900: '#9a1414',
          950: '#520808',
        },
        // Warm amber accent — #FFD45A range
        gold: {
          50:  '#fffcee',
          100: '#fff6cc',
          200: '#ffed90',
          300: '#ffe060',
          400: '#ffd45a',   // #FFD45A
          500: '#ffc420',
          600: '#e0a000',
          700: '#b87e00',
          800: '#956314',
          900: '#7a5018',
          950: '#3d2808',
        },
        // Warm sand — backgrounds & borders
        sand: {
          50:  '#fdfaf6',
          100: '#f8f2e8',
          200: '#f0e4d0',
          300: '#e4d0b8',
          400: '#d0b898',
          500: '#ba9e7a',
          600: '#9e8462',
          700: '#826a4c',
          800: '#6a5540',
          900: '#564436',
          950: '#2e2418',
        },
        ink: {
          800: '#2a1808',
          850: '#201208',
          900: '#180e06',
          950: '#110804',
        },
      },
      fontSize: {
        'display-2xl': ['4.5rem',  { lineHeight: '1.08', letterSpacing: '-0.02em'  }],
        'display-xl':  ['3.75rem', { lineHeight: '1.1',  letterSpacing: '-0.018em' }],
        'display-lg':  ['3rem',    { lineHeight: '1.12', letterSpacing: '-0.015em' }],
        'display-md':  ['2.25rem', { lineHeight: '1.2',  letterSpacing: '-0.01em'  }],
        'display-sm':  ['1.875rem',{ lineHeight: '1.25', letterSpacing: '-0.005em' }],
      },
      spacing: {
        '18': '4.5rem', '22': '5.5rem', '26': '6.5rem', '30': '7.5rem',
        '112': '28rem', '128': '32rem',
      },
      borderRadius: {
        '4xl': '2rem', '5xl': '2.5rem',
      },
      animation: {
        'fade-up':   'fadeUp 0.65s cubic-bezier(0.16,1,0.3,1) forwards',
        'fade-in':   'fadeIn 0.45s ease forwards',
        'float':     'float 6s ease-in-out infinite',
        'spin-slow': 'spin 8s linear infinite',
      },
      keyframes: {
        fadeUp: {
          '0%':   { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' }, '100%': { opacity: '1' },
        },
        float: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%':     { transform: 'translateY(-8px)' },
        },
      },
      boxShadow: {
        'soft':  '0 2px 16px -4px rgb(0 0 0 / 0.07)',
        'card':  '0 4px 24px -6px rgb(0 0 0 / 0.09)',
        'lift':  '0 16px 48px -12px rgb(0 0 0 / 0.16)',
        'glow':  '0 0 40px -8px rgb(255 90 90 / 0.5)',
        'gold':  '0 0 32px -6px rgb(255 212 90 / 0.45)',
        'nav':   '0 8px 40px -8px rgb(0 0 0 / 0.12), 0 0 0 1px rgb(255 255 255 / 0.6)',
      },
    },
  },
  plugins: [],
};

export default config;
