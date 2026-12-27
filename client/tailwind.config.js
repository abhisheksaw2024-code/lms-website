/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        growNavy: {
          950: '#0A1F1B',
          900: '#102D26',
          800: '#163B32',
          700: '#1D4D42',
        },
        growBlue: {
          50: '#E8F3ED',
          100: '#D1E7DC',
          400: '#35A57D',
          500: '#258B67',
          600: '#123B32',
          700: '#0E2F28',
        },
        growGreen: {
          50: '#E8F3ED',
          100: '#D1E7DC',
          400: '#35A57D',
          500: '#258B67',
          600: '#1D7053',
          700: '#123B32',
        },
        growAmber: {
          300: '#FCD34D',
          400: '#FBBF24',
          500: '#F59E0B',
          600: '#D97706',
        },
        growPurple: {
          50: '#F5F3FF',
          100: '#EDE9FE',
          500: '#8B5CF6',
          600: '#7C3AED',
          700: '#6D28D9',
        },
        growIndigo: {
          50: '#EEF2FF',
          500: '#6366F1',
          600: '#4F46E5',
        },
        growRose: {
          50: '#FFF1F2',
          500: '#F43F5E',
          600: '#E11D48',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Plus Jakarta Sans"', '"Inter"', 'Georgia', 'serif'],
        mono: ['"Fira Code"', '"Cascadia Code"', 'Consolas', 'monospace'],
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #123B32 0%, #258B67 100%)',
        'brand-gradient-purple': 'linear-gradient(135deg, #123B32 0%, #1F6F54 100%)',
        'hero-gradient': 'radial-gradient(ellipse at top, #163B32 0%, #0A1F1B 70%)',
        'card-gradient': 'linear-gradient(135deg, #102D26 0%, #163B32 100%)',
        'store-gradient': 'linear-gradient(135deg, #123B32 0%, #258B67 100%)',
        'affiliate-gradient': 'linear-gradient(135deg, #258B67 0%, #123B32 100%)',
        'blog-gradient': 'linear-gradient(135deg, #123B32 0%, #258B67 100%)',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'slide-down': 'slideDown 0.2s ease-out',
        'bounce-gentle': 'bounceGentle 2s infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideDown: {
          '0%': { opacity: '0', transform: 'translateY(-8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        bounceGentle: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-4px)' },
        }
      },
      boxShadow: {
        'glow-blue': '0 0 20px rgba(37, 139, 103, 0.25)',
        'glow-green': '0 0 20px rgba(37, 139, 103, 0.25)',
        'glow-purple': '0 0 20px rgba(18, 59, 50, 0.22)',
        'card': '0 1px 3px rgba(18, 59, 50, 0.06), 0 1px 2px -1px rgba(18, 59, 50, 0.04)',
        'card-hover': '0 10px 24px rgba(18, 59, 50, 0.08), 0 4px 10px rgba(18, 59, 50, 0.04)',
      }
    },
  },
  plugins: [],
}
