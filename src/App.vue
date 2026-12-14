<script setup>
import { ref, onMounted } from 'vue'

// null until mounted so server HTML and first client render match (no hydration mismatch)
const theme = ref(null)

onMounted(() => {
  const saved = document.documentElement.getAttribute('data-theme')
  theme.value = saved || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
})

function toggle() {
  theme.value = theme.value === 'dark' ? 'light' : 'dark'
  document.documentElement.setAttribute('data-theme', theme.value)
  try {
    localStorage.setItem('theme', theme.value)
  } catch {}
}
</script>

<template>
  <button
    v-if="theme"
    class="theme-toggle"
    type="button"
    :aria-label="theme === 'dark' ? 'Açık temaya geç' : 'Koyu temaya geç'"
    :title="theme === 'dark' ? 'Açık tema' : 'Koyu tema'"
    @click="toggle"
  >
    <svg v-if="theme === 'dark'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
    <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </svg>
  </button>
  <RouterView />
</template>
