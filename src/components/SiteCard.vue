<script setup>
import { sitePath } from '../sites.js'
import { label, host, favicon } from '../check.js'

defineProps({ site: { type: Object, required: true } })
</script>

<template>
  <RouterLink :to="sitePath(site)" class="card" :class="site.status" :title="`${site.name} çöktü mü?`">
    <img :src="favicon(site.url)" alt="" width="40" height="40" loading="lazy" />
    <div class="meta">
      <h3>{{ site.name }}</h3>
      <small>{{ host(site.url) }}</small>
    </div>
    <div class="right">
      <span class="badge"><i></i>{{ label[site.status] }}</span>
      <small v-if="site.ms !== null">{{ site.ms }} ms</small>
    </div>
  </RouterLink>
</template>

<style scoped>
.card {
  display: flex; align-items: center; gap: 14px;
  padding: 16px; border-radius: 14px; text-decoration: none; color: inherit;
  background: var(--surface); border: 1px solid var(--border);
  transition: transform .15s, box-shadow .15s;
}
.card:hover { transform: translateY(-2px); box-shadow: var(--shadow); }
.card img { border-radius: 10px; background: var(--bg); padding: 4px; }
.meta { flex: 1; min-width: 0; }
.meta h3 { margin: 0; font-size: 1rem; font-weight: 600; }
.meta small { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
small { color: var(--muted); font-size: 0.8rem; }
.right { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; }

.badge {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 4px 10px; border-radius: 999px; font-size: 0.8rem; font-weight: 600;
  color: var(--wait); background: var(--wait-bg); white-space: nowrap;
}
.badge i { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.up .badge { color: var(--up); background: var(--up-bg); }
.down .badge { color: var(--down); background: var(--down-bg); }
.checking .badge i { animation: blink 1s infinite; }
@keyframes blink { 50% { opacity: .2; } }
</style>
