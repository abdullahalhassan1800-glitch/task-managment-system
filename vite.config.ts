import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      // jspdf imports html2canvas dynamically only for its .html() export
      // (which we never use); externalize so the build can resolve it.
      external: ['html2canvas'],
    },
  },
})
