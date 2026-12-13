import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig(() => {
  const apiTarget = `http://localhost:${process.env.API_PORT ?? 4000}`
  const proxy = {
    '/api': {
      target: apiTarget,
      changeOrigin: true,
    },
    '/uploads': {
      target: apiTarget,
      changeOrigin: true,
    },
  }

  return {
    plugins: [react()],
    root: '.',
    publicDir: 'public',
    build: {
      outDir: 'dist',
      emptyOutDir: true,
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src/client'),
        '@shared': path.resolve(__dirname, './src/shared'),
      },
    },
    server: {
      port: Number(process.env.CLIENT_PORT ?? 3000),
      strictPort: false,
      proxy,
      watch: {
        // Server-side files are handled by tsx watch — don't reload the
        // client page when they change.
        ignored: ['**/src/server/**', '**/scripts/**', '**/db/**'],
      },
    },
    preview: {
      port: Number(process.env.CLIENT_PORT ?? 3000),
      strictPort: false,
      proxy,
    },
  }
})
