# Vue 3 + Vite

This template should help get you started developing with Vue 3 in Vite. The template uses Vue 3 `<script setup>` SFCs, check out the [script setup docs](https://v3.vuejs.org/api/sfc-script-setup.html#sfc-script-setup) to learn more.

Learn more about IDE Support for Vue in the [Vue Docs Scaling up Guide](https://vuejs.org/guide/scaling-up/tooling.html#ide-support).


## SEO release checks

Run `npm test` to generate the production artifacts and test the sitemap, redirects, metadata, links, and status HTML. Use `npm start` to serve the built site with the same Node handler as production. Keep published slugs in `src/sites.js` stable. For intentional moves, map the old canonical path directly to the new one in `src/paths.js`.

Set `VITE_SITE_URL` to the canonical HTTPS origin at build time. For optional IndexNow notifications, build and deploy with `INDEXNOW_KEY`, then pass changed sitemap paths to `npm run indexnow -- /e-devlet-coktu-mu`. Use `--all` for an initial full submission. This script targets IndexNow participants. Manage Google indexing through Search Console.
