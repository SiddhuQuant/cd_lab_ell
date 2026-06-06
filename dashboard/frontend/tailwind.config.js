/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // VSCode-inspired dark palette
        editor: {
          bg: '#1e1e1e',
          sidebar: '#252526',
          panel: '#1e1e1e',
          toolbar: '#3c3c3c',
          border: '#3c3c3c',
          accent: '#0078d4',
          'accent-hover': '#106ebe',
          text: '#cccccc',
          'text-muted': '#858585',
          'text-bright': '#ffffff',
          tab: '#2d2d2d',
          'tab-active': '#1e1e1e',
          'tab-border': '#0078d4',
        },
        status: {
          success: '#4ec9b0',
          error: '#f44747',
          warning: '#ce9178',
          info: '#9cdcfe',
        },
      },
      fontFamily: {
        mono: ['"Cascadia Code"', '"Fira Code"', 'Consolas', 'monospace'],
        ui: ['"Segoe UI"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
