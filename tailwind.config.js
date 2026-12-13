/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: { DEFAULT: '#FBF2E7', light: '#FFF8F0', dark: '#F3E3D6' },
        sage: { DEFAULT: '#4F8F80', deep: '#1F5A52' },
        velvet: '#17403D',
        rose: { DEFAULT: '#F2B8C0', light: '#FBE1E4', deep: '#B8506A' },
        night: '#0F2E2E',
        terra: '#D0607A',
        ink: '#2B2235',
        gold: { DEFAULT: '#C9A24A', light: '#EBD08E' },
      },
      fontFamily: {
        ui: ['Manrope', 'system-ui', 'sans-serif'],
        forum: ['Forum', 'Oranienbaum', 'serif'],
        display: ['"Yeseva One"', 'Oranienbaum', '"Old Standard TT"', 'serif'],
        old: ['"Old Standard TT"', 'Georgia', 'serif'],
        sc: ['"Cormorant SC"', '"Cormorant Garamond"', 'serif'],
        script: ['"Great Vibes"', '"Marck Script"', 'cursive'],
        body: ['"Cormorant Garamond"', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
}
