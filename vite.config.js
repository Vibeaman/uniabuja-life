import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    outDir: 'dist',
    // three.js gets its own file: it rarely changes, so browsers keep it cached between game updates.
    rollupOptions: { input: ['index.html', 'admin.html'], output: { manualChunks: { three: ['three'], campus: ['./src/world.js'] } } },
    chunkSizeWarningLimit: 700,
  },
});
