<script setup>
import SiteIcon from './SiteIcon.vue'
import { sitePath } from '../sites.js'
import { label, host } from '../check.js'

defineProps({ site: { type: Object, required: true } })
</script>

<template>
  <RouterLink :to="sitePath(site)" class="card" :class="site.status" :title="`${site.name} çöktü mü?`">
    <SiteIcon :site="site" :size="40" lazy />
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
.meta { flex: 1; min-width: 0; }
.meta h3 { overflow-wrap: anywhere; margin: 0; font-size: 1rem; font-weight: 600; }
.meta small { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
small { color: var(--muted); font-size: 0.8rem; }
.right { min-width: 0; display: flex; flex-direction: column; align-items: flex-end; gap: 4px; }

.badge {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 4px 10px; border-radius: 999px; font-size: 0.8rem; font-weight: 600;
  color: var(--wait); background: var(--wait-bg); text-align: center;
}
.badge i { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.up .badge { color: var(--up); background: var(--up-bg); }
.down .badge { color: var(--down); background: var(--down-bg); }
</style>
