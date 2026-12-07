/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Core Bloom Cycle Floral Palette
        plum: {
          DEFAULT: '#3B1237',
          50: '#FBF4FA',
          100: '#F4E5F2',
          200: '#E7C8E3',
          300: '#D29ECC',
          400: '#B569AC',
          500: '#8E3E84',
          600: '#6B2462',
          700: '#4D194D',
          800: '#3B1237',
          900: '#270A24',
        },
        magenta: {
          DEFAULT: '#9E1F63',
          light: '#C23882',
          dark: '#78144A',
        },
        coral: {
          DEFAULT: '#F06449',
          light: '#F68B76',
          dark: '#D4492F',
        },
        blush: {
          DEFAULT: '#FCE7F3',
          100: '#FBCFE8',
          200: '#F9A8D4',
          300: '#F472B6',
        },
        ivory: {
          DEFAULT: '#FFFDF9',
          50: '#FFFFFF',
          100: '#FFFDF9',
          200: '#FDF2F8',
          300: '#FCE7F3',
        },
        leaf: {
          DEFAULT: '#2D6A4F',
          light: '#52B788',
          dark: '#1B4332',
        },
        // Semantic aliases for the floral plum, magenta, coral & blush theme
        forest: {
          DEFAULT: '#3B1237',
          50: '#FBF4FA',
          100: '#F4E5F2',
          200: '#E7C8E3',
          300: '#D29ECC',
          400: '#B569AC',
          500: '#8E3E84',
          600: '#6B2462',
          700: '#4D194D',
          800: '#3B1237',
          900: '#270A24',
        },
        sage: {
          DEFAULT: '#40916C',
          light: '#74C69D',
          dark: '#2D6A4F',
        },
        cream: {
          DEFAULT: '#FFFDF9',
          50: '#FFFFFF',
          100: '#FFFDF9',
          200: '#FDF2F8',
          300: '#FCE7F3',
        },
        earth: {
          DEFAULT: '#9E1F63',
          light: '#C23882',
          dark: '#78144A',
        },
        gold: {
          DEFAULT: '#F06449',
          light: '#F68B76',
          dark: '#D4492F',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 35px -10px rgba(59, 18, 55, 0.08)',
        card: '0 10px 30px -6px rgba(158, 31, 99, 0.12)',
        luxury: '0 24px 60px -15px rgba(59, 18, 55, 0.22)',
      },
    },
  },
  plugins: [],
};
