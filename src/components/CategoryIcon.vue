<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  id: { type: String, required: true },
  size: { type: Number, default: 64 },
  animate: { type: Boolean, default: false },
})

const symbols = {
  social: '💬', streaming: '▶', shopping: '🛍', finance: '₺', telecom: '📶', travel: '🚆',
  news: '📰', sports: '⚽', gaming: '🎮', tech: '💻', gov: '🏛', other: '🌐',
}

const canvas = ref(null)
const ready = ref(false)

watch(() => props.animate, async (enabled, _, onCleanup) => {
  if (!enabled) return
  let cancelled = false
  let dispose
  onCleanup(() => {
    cancelled = true
    ready.value = false
    dispose?.()
  })
  try {
    const { mountIcon } = await import('../icons3d.js')
    if (cancelled || !canvas.value) return
    dispose = mountIcon(props.id, canvas.value, () => true)
    ready.value = Boolean(dispose)
  } catch {
    // The static icon remains visible if the chunk or WebGL is unavailable.
  }
}, { flush: 'post' })
</script>

<template>
  <span class="icon" :style="{ width: size + 'px', height: size + 'px' }" aria-hidden="true">
    <span v-if="!ready" class="fallback">{{ symbols[id] ?? symbols.other }}</span>
    <canvas v-if="animate" v-show="ready" ref="canvas"></canvas>
  </span>
</template>

<style scoped>
.icon { position: relative; display: inline-block; flex: none; }
canvas { display: block; width: 100%; height: 100%; }
.fallback {
  position: absolute; inset: 0; display: grid; place-items: center;
  font-size: 2rem; font-weight: 700; color: var(--accent);
}
</style>
