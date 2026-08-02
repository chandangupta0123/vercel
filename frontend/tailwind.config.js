/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ['Space Grotesk', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
        body: ['Inter', 'sans-serif'],
      },
      colors: {
        void: '#08090D',
        panel: '#12141C',
        'panel-2': '#181B26',
        border: '#232635',
        'text-primary': '#E6E8EF',
        'text-muted': '#8B92A6',
        signal: '#5EEAD4',
        volt: '#A78BFA',
        easy: '#34D399',
        medium: '#FBBF24',
        hard: '#FB7185',
      }
    }
  },
  plugins: []
}
