<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'

const props = defineProps({
  id: { type: String, required: true },
  size: { type: Number, default: 64 },
  active: { type: Boolean, default: false },
})

const canvas = ref(null)
const failed = ref(false)
let unmount = null
let gone = false

onMounted(async () => {
  // three.js is large: load it lazily so the page shell appears first
  const { mountIcon } = await import('../icons3d.js')
  if (gone) return
  unmount = mountIcon(props.id, canvas.value, () => props.active)
  failed.value = !unmount
})
onBeforeUnmount(() => {
  gone = true
  unmount?.()
})
</script>

<template>
  <span class="icon3d" :style="{ width: size + 'px', height: size + 'px' }" aria-hidden="true">
    <canvas ref="canvas" :style="{ width: size + 'px', height: size + 'px' }"></canvas>
    <span v-if="failed" class="fallback">{{ id[0].toUpperCase() }}</span>
  </span>
</template>

<style scoped>
.icon3d { position: relative; display: inline-block; flex: none; }
canvas { display: block; }
.fallback {
  position: absolute; inset: 0; display: grid; place-items: center;
  font-weight: 800; font-size: 1.4rem; color: var(--accent);
}
</style>
