/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        sunset: {
          50:  '#FFF8F0',
          100: '#FFECD6',
          200: '#FFD4A8',
          300: '#FFB870',
          400: '#FF9A3D',
          500: '#F07818',
          600: '#D45E0A',
          700: '#A8450C',
          800: '#7A3312',
          900: '#542410',
        },
        warm: {
          50:  '#FDF8F5',
          100: '#FAF0E8',
          200: '#F5E0D0',
          300: '#ECC9AE',
          400: '#E0AD86',
          500: '#D49468',
          600: '#C07A4E',
          700: '#A0603D',
          800: '#7D4A30',
          900: '#5A3524',
        },
        sage: {
          50:  '#F4F7F4',
          100: '#E6EDE6',
          200: '#CDDACD',
          300: '#A8BFA8',
          400: '#7FA07F',
          500: '#5E835E',
          600: '#486A48',
          700: '#3A553A',
          800: '#2E432E',
          900: '#253525',
        },
      },
      fontFamily: {
        display: ['"Noto Serif SC"', 'serif'],
        body: ['"Noto Sans SC"', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      boxShadow: {
        'warm': '0 4px 20px rgba(240, 120, 24, 0.12)',
        'warm-lg': '0 8px 40px rgba(240, 120, 24, 0.18)',
        'card': '0 2px 12px rgba(0, 0, 0, 0.06)',
        'card-hover': '0 8px 30px rgba(0, 0, 0, 0.1)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'pulse-warm': 'pulseWarm 2s infinite',
        'breathe': 'breathe 4s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseWarm: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(240, 120, 24, 0.4)' },
          '50%': { boxShadow: '0 0 0 12px rgba(240, 120, 24, 0)' },
        },
        breathe: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.02)' },
        },
      },
    },
  },
  plugins: [],
}
