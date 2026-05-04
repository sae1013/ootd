/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // 시안에서 추출한 베이스
        background: '#F5F1EA',
        surface: '#FFFFFF',
        'surface-alt': '#EDE7DC',

        // 포인트
        primary: '#3B4A2F',     // 다크 올리브
        accent: '#D97842',      // 오렌지

        // 보조
        brown: '#5C4033',
        cream: '#E8DFCF',
        border: '#E5DFD3',

        // 텍스트
        'text-primary': '#1F1F1F',
        'text-secondary': '#6B6B6B',
        'text-muted': '#9B9B9B',
      },
      borderRadius: {
        pill: '999px',
      },
    },
  },
  plugins: [],
};
