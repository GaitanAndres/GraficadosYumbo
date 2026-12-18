<script setup>
// Campos de un formulario de AdminLista. "formulario" es un objeto reactivo que se edita en su lugar.
defineProps({
  campos: { type: Array, required: true },
  formulario: { type: Object, required: true },
})
</script>

<template>
  <template v-for="c in campos" :key="c.campo">
    <label v-if="c.tipo === 'si_no'" class="admin-check">
      <input v-model="formulario[c.campo]" type="checkbox" />
      <span>{{ c.etiqueta }}</span>
    </label>

    <label v-else class="admin-campo">
      <span>{{ c.etiqueta }}<em v-if="c.opcional"> (opcional)</em></span>

      <select v-if="c.tipo === 'opcion'" v-model="formulario[c.campo]" required>
        <option v-for="o in c.opciones" :key="o.valor" :value="o.valor">{{ o.nombre }}</option>
      </select>

      <span v-else-if="c.tipo === 'pesos'" class="admin-campo__prefijo">
        <em>$</em>
        <input
          v-model="formulario[c.campo]"
          type="number"
          :min="c.minimo ?? 0"
          :step="c.paso || 'any'"
          inputmode="decimal"
          :required="!c.opcional"
          :placeholder="c.ejemplo"
        />
      </span>

      <span v-else-if="c.tipo === 'numero'" :class="{ 'admin-campo__sufijo': c.sufijo }">
        <input
          v-model="formulario[c.campo]"
          type="number"
          :min="c.minimo ?? 0"
          :step="c.paso || 'any'"
          inputmode="decimal"
          :required="!c.opcional"
          :placeholder="c.ejemplo"
        />
        <em v-if="c.sufijo">{{ c.sufijo }}</em>
      </span>

      <input v-else-if="c.tipo === 'fecha'" v-model="formulario[c.campo]" type="date" :required="!c.opcional" />

      <input
        v-else
        v-model="formulario[c.campo]"
        type="text"
        :maxlength="c.maximo || 120"
        :required="!c.opcional"
        :placeholder="c.ejemplo"
        :list="c.sugerencias ? `sugerencias-${c.campo}` : undefined"
      />
      <datalist v-if="c.sugerencias" :id="`sugerencias-${c.campo}`">
        <option v-for="s in c.sugerencias" :key="s" :value="s" />
      </datalist>

      <small v-if="c.ayuda">{{ c.ayuda }}</small>
    </label>
  </template>
</template>
