import { defineConfig } from '@vben/vite-config';

export default defineConfig(async () => {
  return {
    application: {},
    vite: {
      server: {
        port: 5666,
        proxy: {
          '/api': {
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/api/, ''),
            // mock代理目标地址
            target: 'http://localhost:5320/api',
            ws: true,
          },
          '/backend': {
            changeOrigin: true,
            target: 'http://ai_stream2_backend:8001',
          },
          '/ffmpeg': {
            changeOrigin: true,
            target: 'http://ai_stream2_backend:8001',
          },
          '/hls': {
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/hls/, ''),
            target: 'http://ai_stream2_mediamtx:8888',
          },
        },
      },
    },
  };
});
