/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Syne', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        sky: {
          950: '#030712',
          900: '#0a1628',
          800: '#0f2447',
          700: '#1a3a6b',
          600: '#1e4d8c',
          500: '#2563b0',
        },
        aurora: {
          blue: '#38bdf8',
          purple: '#a78bfa',
          teal: '#2dd4bf',
          amber: '#fbbf24',
        }
      },
      backgroundImage: {
        'night-sky': 'radial-gradient(ellipse at top, #1a3a6b 0%, #0a1628 50%, #030712 100%)',
        'dawn-sky': 'linear-gradient(135deg, #0f2447 0%, #1a3a6b 40%, #2d5a8a 70%, #f97316 100%)',
        'glass': 'linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.03) 100%)',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'pulse-slow': 'pulse 4s ease-in-out infinite',
        'spin-slow': 'spin 20s linear infinite',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        }
      },
      backdropBlur: {
        xs: '2px',
      }
    },
  },
  plugins: [],
}
