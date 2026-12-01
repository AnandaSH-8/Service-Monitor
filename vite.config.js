import { defineConfig } from 'vite';
import tailwindcss from 'tailwindcss';
import autoprefixer from 'autoprefixer';

export default defineConfig({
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
