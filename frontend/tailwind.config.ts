import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#FF5A1F',
        'primary-light': '#FF7A45',
        'primary-lighter': '#FFF4EF',
        background: '#FAFAFA',
        card: '#FFFFFF',
        text: '#111827',
        'text-muted': '#6B7280',
        border: '#E5E7EB',
        success: '#22C55E',
        warning: '#F59E0B',
      },
    },
  },
  plugins: [],
}

export default config
