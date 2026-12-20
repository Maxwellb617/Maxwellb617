import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Vite config: React for the UI, Tailwind for styling.
export default defineConfig({
  plugins: [react(), tailwindcss()],
})
