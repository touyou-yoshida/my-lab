import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// GitHub Pages URL: https://<user>.github.io/<repository-name>/stopwatch/
// Replace <repository-name> with the actual GitHub repository name.
export default defineConfig({
  base: '/my-lab/stopwatch/',
  plugins: [vue()],
  build: {
    // Publish this app under docs/stopwatch/ alongside other future contents.
    outDir: 'docs/stopwatch',
    emptyOutDir: true,
  },
})
