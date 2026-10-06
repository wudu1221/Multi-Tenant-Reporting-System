** @type {import('tailwindcss').Config} */

export default {

  darkMode: 'class',

  content: [

    "./index.html",

    "./src/**/*.{js,ts,jsx,tsx}",

  ],

  theme: {

    extend: {

      colors: {

        brand: {

          50: '#f0f4f8',

          100: '#d9e2ec',

          500: '#1f4e78',

          600: '#193e60',

          700: '#122e48',

        }

      }

    },

  },

  plugins: [],

} 

