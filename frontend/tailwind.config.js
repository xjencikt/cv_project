/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        board: {
          DEFAULT: '#1a3828',
          light:   '#224830',
          dark:    '#122018',
          frame:   '#0d1a10',
        },
        chalk: {
          DEFAULT: '#e8e4d9',
          white:   '#f0ede4',
          yellow:  '#f5d94e',
          blue:    '#9dcfe8',
          pink:    '#f5a0b0',
          green:   '#7de8b0',
          dim:     '#b0aa98',
        },
        paper: {
          DEFAULT: '#fef9ec',
          lined:   '#f5efd8',
          dark:    '#e8dfc0',
          manila:  '#f0e4c0',
        },
        pin: {
          red:    '#e63946',
          blue:   '#457b9d',
          yellow: '#f4a261',
          green:  '#2a9d8f',
        },
        cork: {
          DEFAULT: '#c4914a',
          light:   '#d4a968',
          dark:    '#a07038',
        },
      },
      fontFamily: {
        sans:  ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        chalk: ['Caveat', 'cursive'],
      },
      boxShadow: {
        paper:  '0 4px 6px -1px rgba(0,0,0,0.4), 0 2px 4px -2px rgba(0,0,0,0.3), inset 0 0 0 1px rgba(0,0,0,0.06)',
        'paper-lg': '0 10px 25px -3px rgba(0,0,0,0.5), 0 4px 10px -4px rgba(0,0,0,0.3)',
        pin:    '0 4px 8px rgba(0,0,0,0.5), inset 0 1px 2px rgba(255,255,255,0.25)',
        chalk:  '0 2px 0 rgba(0,0,0,0.25)',
      },
      backgroundImage: {
        'board-lines': `repeating-linear-gradient(
          0deg,
          transparent,
          transparent 27px,
          rgba(255,255,255,0.04) 27px,
          rgba(255,255,255,0.04) 28px
        )`,
        'paper-lines': `repeating-linear-gradient(
          0deg,
          transparent,
          transparent 23px,
          #d4c8a0 23px,
          #d4c8a0 24px
        )`,
      },
    },
  },
  plugins: [],
}
