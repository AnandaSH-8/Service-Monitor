import { defineConfig } from 'vite';
import tailwindcss from 'tailwindcss';
import autoprefixer from 'autoprefixer';

export default defineConfig({
  server: {
    host: '127.0.0.1',
    port: 3000,
    strictPort: true,
    proxy: { '/api': 'http://127.0.0.1:' + (process.env.PORT || 3001) },
  },
  root: 'frontend',
  esbuild: { jsx: 'automatic' },
  css: {
    postcss: {
      plugins: [
        tailwindcss({
          content: ['./frontend/index.html', './frontend/src/**/*.{js,jsx}'],
          corePlugins: { preflight: false },
        }),
        autoprefixer(),
      ],
    },
  },
  build: { outDir: '../dist', emptyOutDir: true },
});
