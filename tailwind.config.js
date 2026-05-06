/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx,ts,tsx}", "./app/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#2C3E50",
        secondary: "#1ABC9C",
        accent: "#E67E22",
        background: "#F8F9FA",
      },
    },
  },
  plugins: [],
};
