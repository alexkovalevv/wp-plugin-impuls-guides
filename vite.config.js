import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  mode: process.env.NODE_ENV || 'development',
  root: resolve(__dirname, 'src'),
  publicDir: resolve(__dirname, 'src/resources'),
  build: {
    outDir: resolve(__dirname, 'dist'),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'src/js/main.js'),
        admin: resolve(__dirname, 'src/js/admin.js'),
        styles: resolve(__dirname, 'src/scss/style.scss'),
        'admin-styles': resolve(__dirname, 'src/scss/admin.scss'),
      },
      output: {
        entryFileNames: 'js/[name].js',
        chunkFileNames: 'js/[name]-[hash].js',
        assetFileNames: (assetInfo) => {
          if (/\.(css)$/.test(assetInfo.name)) {
            return 'css/[name].[ext]';
          }
          if (/\.(woff|woff2|ttf|eot)$/i.test(assetInfo.name)) {
            return 'fonts/[name].[ext]';
          }
          if (/\.(png|jpe?g|svg|gif)$/i.test(assetInfo.name)) {
            return 'images/[name].[ext]';
          }
          return 'assets/[name].[ext]';
        },
      },
    },
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: false,
        drop_debugger: true,
      },
    },
  },
  server: {
    port: 3001,
    open: true,
    cors: true,
  },
  css: {
    postcss: {
      plugins: [
        require('autoprefixer'),
        require('cssnano')({
          preset: [
            'default',
            {
              discardComments: { removeAll: true },
            },
          ],
        }),
      ],
    },
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
      '@js': resolve(__dirname, 'src/js'),
      '@scss': resolve(__dirname, 'src/scss'),
    },
  },
});
