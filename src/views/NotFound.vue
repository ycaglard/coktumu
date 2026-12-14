<template>
  <main class="nf">
    <h1>Sayfa bulunamadı</h1>
    <p>Aradığınız sayfa mevcut değil ya da taşınmış olabilir.</p>
    <RouterLink to="/">Ana sayfaya dön</RouterLink>
  </main>
</template>

<style scoped>
.nf { max-width: 520px; margin: 0 auto; padding: 96px 20px; text-align: center; }
h1 { margin: 0 0 8px; font-size: 2rem; letter-spacing: -0.03em; }
p { color: var(--muted); margin: 0 0 20px; }
a { color: var(--accent); font-weight: 600; text-decoration: none; }
</style>
