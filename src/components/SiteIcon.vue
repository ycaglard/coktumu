<script setup>
import { ref, watch } from 'vue'
import { favicon } from '../check.js'

const props = defineProps({
  site: { type: Object, required: true },
  size: { type: Number, required: true },
  lazy: { type: Boolean, default: false },
})

const missing = ref(false)
watch(() => props.site.url, () => { missing.value = false })
</script>

<template>
  <span class="favicon" :style="{ '--icon-size': size + 'px' }" aria-hidden="true">
    <img v-if="!missing" :src="favicon(site.url)" alt="" :width="size" :height="size"
      :loading="lazy ? 'lazy' : undefined" decoding="async" @error="missing = true" />
    <span v-else>{{ site.name.trim().slice(0, 1).toLocaleUpperCase('tr-TR') }}</span>
  </span>
</template>

<style scoped>
.favicon {
  display: inline-grid; place-items: center; flex: none; vertical-align: middle;
  width: var(--icon-size); height: var(--icon-size); overflow: hidden;
  border-radius: 25%; background: var(--bg); color: var(--accent); font-weight: 700;
}
img { display: block; padding: 4px; }
</style>
