/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",   // js, jsx 파일만 감지
  ],
  extend: {
    colors: {
      primary: '#3b82f6', // 원하는 색상 (예: 파랑)
    },
  },
  plugins: [],
};
