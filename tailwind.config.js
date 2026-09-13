/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'batik-primary': '#C62828',
        'batik-primary-dark': '#B71C1C',
        'batik-gold': '#D4AF37',
        'batik-gold-light': '#E4C158',
        'batik-cream': '#FFFFFF',
        'batik-charcoal': '#1C1C1C',
        'batik-border': '#E0E0E0',
      },
      fontFamily: {
        bg: ['Outfit', 'sans-serif'], // Just for safety if needed
        sans: ['Outfit', 'sans-serif'],
        inter: ['Inter', 'sans-serif'],
        serif: ['Plus Jakarta Sans', 'serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.6s ease-out',
        'slide-up': 'slideUp 0.6s ease-out',
        'glow': 'pulseGlow 2s infinite',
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
        pulseGlow: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.8', transform: 'scale(1.05)' },
        }
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.07)',
        'premium': '0 20px 40px -12px rgba(0, 0, 0, 0.15)',
        'gold': '0 10px 30px -8px rgba(212, 175, 55, 0.3)',
      },
    },
  },
  plugins: [],
}