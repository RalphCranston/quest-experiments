import { defineConfig } from 'vite';
import { geminiVertexPlugin } from '../shared/gemini-vite-plugin.js';

export default defineConfig({
  base: './',
  build: {
    target: 'esnext',
  },
  plugins: [geminiVertexPlugin()],
  server: {
    host: true,
    port: 5172,
    allowedHosts: true,
  },
});
