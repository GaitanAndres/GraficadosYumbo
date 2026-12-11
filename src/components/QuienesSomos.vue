<script setup>
import Pagina from './Pagina.vue'
import MarcoFoto from './MarcoFoto.vue'
import Infinito from './Infinito.vue'
import Icono from './Icono.vue'
import { FOTOS } from '../config/sitio.js'

const valores = [
  {
    icono: 'lapiz',
    clase: 'valor--azul',
    titulo: 'Hecho a mano',
    texto: 'Cada pieza la preparamos, imprimimos y sublimamos nosotros.',
  },
  {
    icono: 'destello',
    clase: 'valor--magenta',
    titulo: '100% personalizado',
    texto: 'Tu foto, tu frase o tu logo, lo diseñamos a tu gusto.',
  },
  {
    icono: 'corazon',
    clase: 'valor--amarillo',
    titulo: 'Con propósito',
    texto: 'Tu compra impulsa un proyecto familiar y nos impulsa a seguir.',
  },
]
</script>

<template>
  <Pagina id="quienes-somos">
    <div class="pagina__contenido">
      <h2 class="titulo-pagina">Quiénes somos</h2>

      <div class="nosotros">
        <MarcoFoto
          class="nosotros__foto"
          :src="FOTOS.nosotros"
          alt="Mamá e hijo trabajando juntos en el taller de Graficados Yumbo"
          etiqueta="Foto de mamá e hijo"
          detalle="En el taller, trabajando juntos (290 × 380)"
        />

        <div class="nosotros__texto">
          <p class="nosotros__entrada">
            Somos un taller familiar ubicado en Yumbo, donde una mamá y su hijo convierten objetos
            de todos los días en regalos con historia.
          </p>
          <p>
            Cada pedido lo hacemos a mano entre los dos, preparamos el diseño, lo imprimimos y lo
            sublimamos pieza por pieza.
          </p>
          <p>
            Mi hijo es autista y es parte esencial de este emprendimiento. El taller es también su
            espacio para crear, aprender y compartir su talento.
          </p>
        </div>
      </div>

      <div class="neuro">
        <Infinito class="neuro__infinito" />
        <div>
          <h3>Un emprendimiento neurodiverso</h3>
          <p>
            El infinito de colores representa la neurodiversidad, hay muchas formas de pensar,
            sentir y crear, y todas valen. Al comprarnos apoyas nuestro trabajo y la ilusión de
            seguir creciendo.
          </p>
        </div>
      </div>

      <ul class="valores">
        <li v-for="valor in valores" :key="valor.titulo" class="valor" :class="valor.clase">
          <span class="valor__icono"><Icono :nombre="valor.icono" :tamano="16" /></span>
          <h3>{{ valor.titulo }}</h3>
          <p>{{ valor.texto }}</p>
        </li>
      </ul>
    </div>
  </Pagina>
</template>
