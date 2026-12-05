import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// VITE_BASE: '/' for a custom domain or user site; '/<repo-name>/' for a GitHub project page.
export default defineConfig({ base: process.env.VITE_BASE || '/', plugins: [react()] })
