import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Dark navy — header, footer, hero backgrounds
        navy: {
          950: '#0A1930',
          900: '#102542',
          800: '#1B3A5C',
          700: '#2C5079',
        },
        // Deep forest green — primary brand color: eyebrows, dividers, hover states, icons
        forest: {
          700: '#075A40',
          600: '#0B6E4F',
          500: '#2E8968',
          100: '#DCEEE6',
        },
        // Golden orange — accent, used sparingly for donate/CTA buttons and stat highlights
        amber: {
          600: '#C98600',
          500: '#F4A300',
          400: '#F7B733',
          100: '#FDEBC7',
        },
        // Royal blue — secondary color: links, trust/partnership elements
        royal: {
          700: '#00408A',
          600: '#0056B8',
          500: '#3374C4',
          100: '#D6E6F7',
        },
        // Off-white backgrounds and card surfaces
        mist: {
          50: '#F8FAFC',
          100: '#EEF2F6',
          200: '#E3E9EF',
        },
        // Body text
        slate: {
          900: '#1F2937',
          700: '#374151',
          500: '#6B7280',
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      maxWidth: {
        content: '1240px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(16, 37, 66, 0.06), 0 10px 28px -10px rgba(16, 37, 66, 0.14)',
        'card-hover': '0 4px 10px rgba(16, 37, 66, 0.08), 0 20px 40px -14px rgba(16, 37, 66, 0.20)',
      },
      borderRadius: {
        lg: '14px',
        xl: '18px',
      },
      transitionTimingFunction: {
        smooth: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
} satisfies Config
