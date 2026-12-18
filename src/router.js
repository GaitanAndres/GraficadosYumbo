/**
 * router.js — Cada parte de la página es un módulo con su propia dirección:
 *
 *   #/                  Inicio (portada)
 *   #/nosotros          Quiénes somos
 *   #/categoria/mugs    Una categoría del catálogo (el slug viene de Supabase)
 *   #/precios           Lista de precios y cómo hacer el pedido
 *   #/admin             Administración (precios, costos y ventas; no aparece en el menú)
 *
 * Se usan direcciones con "#" para que la página funcione en cualquier hosting
 * sin configurar nada (al recargar o compartir un enlace siempre abre bien).
 */
import { createRouter, createWebHashHistory } from 'vue-router'
import Portada from './components/Portada.vue'
import QuienesSomos from './components/QuienesSomos.vue'
import CategoriaView from './views/CategoriaView.vue'
import PreciosView from './views/PreciosView.vue'

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'inicio', component: Portada },
    { path: '/nosotros', name: 'nosotros', component: QuienesSomos, meta: { titulo: 'Quiénes somos' } },
    { path: '/categoria/:slug', name: 'categoria', component: CategoriaView, props: true },
    { path: '/precios', name: 'precios', component: PreciosView, meta: { titulo: 'Lista de precios' } },
    // Se carga aparte: los visitantes del catálogo nunca descargan este código
    {
      path: '/admin',
      name: 'admin',
      component: () => import('./views/AdminView.vue'),
      meta: { titulo: 'Administración', admin: true },
    },
    // Cualquier dirección desconocida vuelve al inicio
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  // Al cambiar de módulo se empieza arriba; con "Atrás" se vuelve a donde se estaba
  scrollBehavior(destino, origen, posicionGuardada) {
    return posicionGuardada || { top: 0 }
  },
})
