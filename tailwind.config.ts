import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        archivo: ['Archivo', 'sans-serif'],
      },
      colors: {
        neo: {
          bg: '#FFFEF0',
          accent: '#FF6B6B',
          black: '#000000',
        }
      },
      boxShadow: {
        'neo': '8px 8px 0 0 #000',
        'neo-sm': '4px 4px 0 0 #000',
      }
    },
  },
  plugins: [],
}
export default config