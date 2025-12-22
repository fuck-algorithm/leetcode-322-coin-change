/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#3b82f6',
          dark: '#2563eb',
        },
        success: "#22c55e",
        error: "#ef4444",
        warning: "#f59e0b",
        background: "#f9fafb",
        text: "#1f2937",
        highlight: "#8b5cf6",
      },
    },
  },
  plugins: [],
}; 