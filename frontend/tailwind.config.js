/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        busan: {
          blue: "#0066B3",
          light: "#EBF5FB",
          dark: "#003A66",
          teal: "#00A896",
          sand: "#F4F1DE",
          accent: "#0284C7"
        }
      },
      animation: {
        'wind-blow': 'windBlow 3s ease-in-out infinite',
        'typhoon-shake': 'typhoonShake 0.4s ease-in-out infinite alternate',
        'gentle-float': 'float 3s ease-in-out infinite',
        'pulse-subtle': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        windBlow: {
          '0%, 100%': { transform: 'rotate(-4deg) translateY(0px)' },
          '50%': { transform: 'rotate(6deg) translateY(-4px)' },
        },
        typhoonShake: {
          '0%': { transform: 'rotate(-12deg) translate(-2px, -3px)' },
          '100%': { transform: 'rotate(15deg) translate(3px, 2px)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        }
      }
    },
  },
  plugins: [],
}
