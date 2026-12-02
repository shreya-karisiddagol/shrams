/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Obsidian / cosmic navy surfaces
        ink: {
          950: '#03040a',
          900: '#060812',
          850: '#090d1b',
          800: '#0e1324',
          750: '#131a2e',
          700: '#19213a',
          600: '#232d4a',
          500: '#33405f',
        },
        // Warm ivory / silver typography
        mist: {
          50: '#fffaf0',
          100: '#f7edd9',
          200: '#e9dcc4',
          300: '#c8bcab',
          400: '#9a9084',
          500: '#736b63',
          600: '#4e4944',
        },
        // Celestial gold / champagne fire
        primary: {
          50: '#21180a',
          100: '#2f2210',
          200: '#4e3718',
          300: '#7f5926',
          400: '#c7983f',
          500: '#e8b45a',
          600: '#f6ce86',
          700: '#ffe4b0',
          800: '#5d4219',
          900: '#3b2a10',
        },
        // Plasma cyan / ice blue
        warden: {
          50: '#061a22',
          100: '#082733',
          200: '#0c3b4e',
          300: '#11617c',
          400: '#23aacb',
          500: '#69ddf6',
          600: '#9ceaff',
          700: '#c8f4ff',
          800: '#0d5569',
          900: '#073440',
        },
        // Ember highlights
        ember: {
          300: '#ffd0a1',
          400: '#ffb179',
          500: '#ff8f57',
          600: '#e9713d',
        },
        gray: {
          50: '#080b16',
          100: '#0d1120',
          200: '#151b2d',
          300: '#20283e',
          400: '#4f5a70',
          500: '#778196',
          600: '#a1a9b8',
          700: '#c8cdd6',
          800: '#e4e7ec',
          900: '#f7f5ef',
          950: '#ffffff',
        },
        white: '#fffaf0',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Sora', 'Inter', 'system-ui', 'sans-serif'],
        celestial: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        '4xl': '2rem',
      },
      boxShadow: {
        soft: '0 22px 60px -34px rgba(0, 0, 0, 0.95), inset 0 1px 0 rgba(255, 250, 240, 0.035)',
        lift: '0 36px 90px -40px rgba(0, 0, 0, 0.98), inset 0 1px 0 rgba(255, 250, 240, 0.06)',
        glow: '0 0 0 1px rgba(246, 206, 134, 0.18), 0 20px 60px -24px rgba(232, 180, 90, 0.34)',
        celestial: '0 0 70px -18px rgba(246, 206, 134, 0.32), 0 30px 80px -40px rgba(0, 0, 0, 0.95)',
      },
      backgroundImage: {
        'grid-faint':
          'linear-gradient(to right, rgba(255,250,240,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,250,240,0.035) 1px, transparent 1px)',
      },
      animation: {
        'fade-in': 'fadeIn 0.35s ease-out both',
        'fade-up': 'fadeUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) both',
        'slide-in': 'slideIn 0.32s ease-out both',
        'scale-in': 'scaleIn 0.28s cubic-bezier(0.22, 1, 0.36, 1) both',
        shimmer: 'shimmer 2s linear infinite',
        'pulse-soft': 'pulseSoft 3s ease-in-out infinite',
        'orbit-slow': 'orbit 42s linear infinite',
        'float-slow': 'floatSlow 9s ease-in-out infinite',
        'glow-breathe': 'glowBreathe 6s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        fadeUp: {
          '0%': { transform: 'translateY(18px)', opacity: 0 },
          '100%': { transform: 'translateY(0)', opacity: 1 },
        },
        slideIn: {
          '0%': { transform: 'translateX(-14px)', opacity: 0 },
          '100%': { transform: 'translateX(0)', opacity: 1 },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.96)', opacity: 0 },
          '100%': { transform: 'scale(1)', opacity: 1 },
        },
        shimmer: {
          '0%': { backgroundPosition: '-900px 0' },
          '100%': { backgroundPosition: '900px 0' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: 0.4 },
          '50%': { opacity: 0.9 },
        },
        orbit: {
          from: { transform: 'rotate(0deg)' },
          to: { transform: 'rotate(360deg)' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        glowBreathe: {
          '0%, 100%': { opacity: 0.35 },
          '50%': { opacity: 0.75 },
        },
      },
    },
  },
  plugins: [],
}
