import { chatHandler, memoryStore } from './server/chat.mjs';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [{ name: 'local-player-chat', configureServer(server) {
    server.middlewares.use('/api/chat', chatHandler(memoryStore()));
  } }],
  build: {
    outDir: 'dist',
    // three.js gets its own file: it rarely changes, so browsers keep it cached between game updates.
    rollupOptions: { output: { manualChunks: { three: ['three'] } } },
    chunkSizeWarningLimit: 700,
  },
  server: { proxy: { '/presence': 'http://localhost:8787' } },
});
