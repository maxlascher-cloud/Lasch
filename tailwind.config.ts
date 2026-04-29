import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        bg: '#0C0C0C',
        gold: {
          DEFAULT: '#C9A44A',
          light: '#D4B56A',
          dark: '#A8852E',
        },
        'off-white': '#EDE9E3',
        muted: '#9A9490',
        surface: {
          DEFAULT: '#141414',
          2: '#1C1C1C',
          3: '#242424',
        },
        border: '#2A2A2A',
      },
      fontFamily: {
        serif: ['Playfair Display', 'Georgia', 'serif'],
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

export default config
