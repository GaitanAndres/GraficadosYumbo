<script setup>
import { ref } from 'vue'
import { avisoSesion, iniciarSesion } from '../../controllers/AdminController.js'

const correo = ref('')
const contrasena = ref('')
const enviando = ref(false)
const error = ref('')

async function entrar() {
  enviando.value = true
  error.value = ''
  const resultado = await iniciarSesion(correo.value.trim(), contrasena.value)
  enviando.value = false
  if (typeof resultado === 'string') {
    error.value = resultado.replace(/^Error:\s*/, '')
    return
  }
  contrasena.value = ''
}
</script>

<template>
  <section class="admin-login">
    <h1 class="admin-titulo">Entrar a la administración</h1>
    <p class="admin-texto">
      Aquí se manejan los precios, los costos de cada producto y las ventas del mes.
      Solo puede entrar la cuenta de la dueña del negocio.
    </p>

    <p v-if="avisoSesion && !error" class="admin-aviso">{{ avisoSesion }}</p>

    <form class="admin-tarjeta admin-formulario" @submit.prevent="entrar">
      <label class="admin-campo">
        <span>Correo</span>
        <input v-model="correo" type="email" autocomplete="username" required />
      </label>
      <label class="admin-campo">
        <span>Contraseña</span>
        <input v-model="contrasena" type="password" autocomplete="current-password" required />
      </label>

      <p v-if="error" class="admin-error" role="alert">{{ error }}</p>

      <button type="submit" class="admin-boton" :disabled="enviando">
        {{ enviando ? 'Entrando…' : 'Entrar' }}
      </button>
    </form>
  </section>
</template>
