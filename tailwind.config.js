/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        parchment: '#f0ebe0',
        'parchment-dark': '#e8e0d0',
        terracotta: '#a83228',
        'terracotta-light': '#c8603a',
        'terracotta-pale': '#f5e8e3',
        brown: {
          50:  '#faf7f2',
          100: '#f0ebe0',
          200: '#e0d4c4',
          400: '#b89880',
          600: '#7a5c44',
          800: '#3d2015',
          900: '#2a1810',
        },
        sage: '#7a9068',
        'sage-pale': '#e8ede5',
        gold: '#b8822a',
      },
      fontFamily: {
        serif: ['Georgia', 'serif'],
        sans: ['system-ui', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
    },
  },
  plugins: [],
}
