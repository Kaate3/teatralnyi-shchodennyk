/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      // кольори — CSS-змінні: на темній сцені світлий текст, на «реквізиті» (.light-surface) — темний
      colors: {
        paper: { DEFAULT: 'rgb(var(--c-paper) / <alpha-value>)', light: 'rgb(var(--c-paper-l) / <alpha-value>)', dark: 'rgb(var(--c-paper-d) / <alpha-value>)' },
        sage: { DEFAULT: 'rgb(var(--c-sage) / <alpha-value>)', deep: 'rgb(var(--c-sage-d) / <alpha-value>)' },
        velvet: 'rgb(var(--c-velvet) / <alpha-value>)',
        rose: { DEFAULT: '#F2B8C0', light: '#FBE1E4', deep: '#B8506A' },
        night: '#0F2E2E',
        terra: 'rgb(var(--c-terra) / <alpha-value>)',
        ink: 'rgb(var(--c-ink) / <alpha-value>)',
        gold: { DEFAULT: 'rgb(var(--c-gold) / <alpha-value>)', light: 'rgb(var(--c-gold-l) / <alpha-value>)' },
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
