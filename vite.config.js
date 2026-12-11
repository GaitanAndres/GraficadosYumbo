import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  server: {
    // Permite abrir la página desde el celular en la misma red Wi-Fi (http://IP-del-PC:5173)
    host: true,
  },
})
