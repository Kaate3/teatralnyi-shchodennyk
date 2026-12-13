/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: { DEFAULT: '#EFEBDD', light: '#F4F0E4', dark: '#E4DECB' },
        sage: { DEFAULT: '#8A9A6B', deep: '#5E6B45' },
        velvet: '#5C1A24',
        terra: '#C4553F',
        ink: '#1E1B16',
        gold: { DEFAULT: '#B08D57', light: '#D4B98A' },
      },
      fontFamily: {
        ui: ['Manrope', 'system-ui', 'sans-serif'],
        forum: ['Forum', 'Oranienbaum', 'serif'],
        display: ['Oranienbaum', '"Old Standard TT"', 'serif'],
        old: ['"Old Standard TT"', 'Georgia', 'serif'],
        sc: ['"Cormorant SC"', '"Cormorant Garamond"', 'serif'],
        script: ['"Great Vibes"', '"Marck Script"', 'cursive'],
        body: ['"Cormorant Garamond"', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
}
