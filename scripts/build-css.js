// index.html에서 쓰는 Tailwind 클래스를 CSS로 빌드해 <style id="tailwind-css"> 안에 넣습니다.
// 오프라인에서도 디자인이 깨지지 않도록 CDN 대신 페이지 안에 CSS를 내장하기 위함입니다.
// 사용법: npm install && npm run build:css   (index.html에 새 클래스를 추가했을 때 실행)
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const htmlPath = path.join(root, 'index.html');
const input = path.join(root, 'scripts', 'tailwind.input.css');
const css = execFileSync(
  process.execPath,
  [require.resolve('tailwindcss/lib/cli.js'), '-c', path.join(root, 'tailwind.config.js'), '-i', input, '--minify'],
  { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }
).trim();

const html = fs.readFileSync(htmlPath, 'utf8');
const re = /(<style id="tailwind-css">)[\s\S]*?(<\/style>)/;
if (!re.test(html)) throw new Error('index.html에 <style id="tailwind-css"></style> 블록이 없습니다.');
fs.writeFileSync(htmlPath, html.replace(re, (_, a, b) => `${a}${css}${b}`));
console.log(`Tailwind CSS ${(css.length / 1024).toFixed(1)}KB 를 index.html에 내장했습니다.`);
