import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Backend Spring Boot chạy riêng ở cổng 8080.
// Mọi request /api, /login, /register, /logout từ frontend (5173) được proxy sang backend
// để trình duyệt coi như cùng nguồn (giữ được cookie session của Spring Security).
// bypass: nếu là request MỞ TRANG (Accept có text/html) thì trả về index.html cho React Router,
// chỉ proxy các request fetch/gửi form.
const backend = {
  target: 'http://localhost:8080',
  changeOrigin: true,
  bypass(req: { headers: { accept?: string } }) {
    if (req.headers.accept && req.headers.accept.includes('text/html')) {
      return '/index.html'
    }
  },
}

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': { target: 'http://localhost:8080', changeOrigin: true },
      '/login': backend,
      '/register': backend,
      '/logout': backend,
      '/oauth2': backend,
    },
  },
})
