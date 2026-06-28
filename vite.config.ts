import { defineConfig } from 'vite';

// 静的Web完結・CDN非依存・オフライン動作。ローカルで完結するため
// PDFがネット送信される懸念なし。
export default defineConfig({
  base: './',
  build: {
    target: 'es2022',
    assetsInlineLimit: 0,
  },
});
