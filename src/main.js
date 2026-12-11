import { createApp } from 'vue'

// Fuente Poppins servida desde el propio sitio (sin depender de Google Fonts).
// Solo el alfabeto latino: incluye tildes, ñ, ¿ y ¡.
import '@fontsource/poppins/latin-400.css'
import '@fontsource/poppins/latin-600.css'
import '@fontsource/poppins/latin-700.css'
import '@fontsource/poppins/latin-800.css'

import './style.css'
import App from './App.vue'
import { router } from './router.js'

createApp(App).use(router).mount('#app')
