<script setup>
// Icono de la marca en el menú: abre un pequeño formulario para entrar a la administración.
// Si ya hay una sesión abierta, lleva directo al panel.
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { iniciarSesion, sesion } from '../controllers/AdminController.js'
import Icono from './Icono.vue'

const router = useRouter()
const route = useRoute()

const abierto = ref(false)
const correo = ref('')
const contrasena = ref('')
const enviando = ref(false)
const error = ref('')

const contenedor = ref(null)
const boton = ref(null)
const campoCorreo = ref(null)

async function alTocarIcono() {
  if (sesion.value) {
    router.push('/admin')
    return
  }
  if (abierto.value) {
    cerrar()
    return
  }
  abierto.value = true
  error.value = ''
  await nextTick()
  campoCorreo.value?.focus()
}

function cerrar(devolverFoco = false) {
  abierto.value = false
  contrasena.value = ''
  if (devolverFoco) boton.value?.focus()
}

async function entrar() {
  enviando.value = true
  error.value = ''
  const resultado = await iniciarSesion(correo.value.trim(), contrasena.value)
  enviando.value = false

  if (typeof resultado === 'string') {
    error.value = resultado.replace(/^Error:\s*/, '')
    return
  }
  cerrar()
  router.push('/admin')
}

// Se cierra al tocar fuera del formulario
function alTocarFuera(evento) {
  if (contenedor.value && !contenedor.value.contains(evento.target)) cerrar()
}

watch(abierto, (valor) => {
  if (valor) document.addEventListener('pointerdown', alTocarFuera)
  else document.removeEventListener('pointerdown', alTocarFuera)
})

// Y al cambiar de módulo
watch(() => route.fullPath, () => cerrar())

onBeforeUnmount(() => document.removeEventListener('pointerdown', alTocarFuera))
</script>

<template>
  <div ref="contenedor" class="acceso" @keydown.esc="cerrar(true)">
    <button
      ref="boton"
      type="button"
      class="acceso__icono"
      aria-label="Acceso de administración"
      :aria-expanded="sesion ? undefined : abierto"
      aria-controls="acceso-admin"
      @click="alTocarIcono"
    >
      <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
        <rect width="64" height="64" rx="14" fill="#0B1424" />
        <g fill="none" stroke-linecap="round" stroke-width="7">
          <path d="M10 22c8-7 16-8 24-4s14 4 20-1" stroke="#0A7DD0" />
          <path d="M10 34c8-7 16-8 24-4s14 4 20-1" stroke="#DA0350" />
          <path d="M10 46c8-7 16-8 24-4s14 4 20-1" stroke="#F8D000" />
        </g>
      </svg>
    </button>

    <Transition name="acceso">
      <div
        v-if="abierto"
        id="acceso-admin"
        class="acceso__panel"
        role="dialog"
        aria-labelledby="acceso-admin-titulo"
      >
        <div class="acceso__cabecera">
          <p id="acceso-admin-titulo" class="acceso__titulo">Administración</p>
          <button type="button" class="acceso__cerrar" aria-label="Cerrar" @click="cerrar(true)">
            <Icono nombre="cerrar" :tamano="18" />
          </button>
        </div>

        <form class="acceso__formulario" @submit.prevent="entrar">
          <label class="acceso__campo">
            <span>Correo</span>
            <input ref="campoCorreo" v-model="correo" type="email" autocomplete="username" required />
          </label>
          <label class="acceso__campo">
            <span>Contraseña</span>
            <input v-model="contrasena" type="password" autocomplete="current-password" required />
          </label>

          <p v-if="error" class="acceso__error" role="alert">{{ error }}</p>

          <button type="submit" class="acceso__entrar" :disabled="enviando">
            {{ enviando ? 'Entrando…' : 'Entrar' }}
          </button>
        </form>
      </div>
    </Transition>
  </div>
</template>
