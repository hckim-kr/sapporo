/** index.html 안의 Tailwind 클래스를 정적 CSS로 미리 빌드하기 위한 설정 (npm run build:css) */
module.exports = {
  content: ['./index.html'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Pretendard', '-apple-system', 'BlinkMacSystemFont', 'system-ui', 'Roboto', 'sans-serif'],
      },
      colors: {
        snow: { 50: '#f8fafc', 100: '#f0f7ff', 200: '#e0f0fe', 300: '#bae2fd', 500: '#0284c7', 700: '#0369a1', 900: '#0c4a6e' },
        sapporo: { night: '#0a192f', accent: '#38bdf8', gold: '#fbbf24', crimson: '#ef4444' },
      },
    },
  },
};
