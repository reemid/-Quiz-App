import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Base path for deployment
  // Use '/' for Vercel/Netlify
  // Use '/quiz-app/' for GitHub Pages (replace 'quiz-app' with your repo name)
  base: '/',
  build: {
    outDir: 'dist',
    sourcemap: false,
    // Optimize chunk size
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'animation-vendor': ['framer-motion', 'react-spring'],
          'i18n-vendor': ['i18next', 'react-i18next'],
        },
      },
    },
  },
})
