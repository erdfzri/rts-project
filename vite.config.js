import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const page = (file) => fileURLToPath(new URL(file, import.meta.url));

export default defineConfig({
  // Relative URLs, so the build works from a domain root or a sub-folder.
  base: './',
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        home: page('./index.html'),
        services: page('./services.html'),
        admin: page('./admin.html'),
      },
    },
  },
});
