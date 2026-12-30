# Vue 3 + Vite

This template should help get you started developing with Vue 3 in Vite. The template uses Vue 3 `<script setup>` SFCs, check out the [script setup docs](https://v3.vuejs.org/api/sfc-script-setup.html#sfc-script-setup) to learn more.

Learn more about IDE Support for Vue in the [Vue Docs Scaling up Guide](https://vuejs.org/guide/scaling-up/tooling.html#ide-support).


## SEO release checks

Run `npm test` to generate the production artifacts and test the sitemap, redirects, metadata, links, and status HTML. Use `npm start` to serve the built site with the same Node handler as production. Keep published slugs in `src/sites.js` stable. For intentional moves, map the old canonical path directly to the new one in `src/paths.js`.

Set `VITE_SITE_URL` to the canonical HTTPS origin at build time. For optional IndexNow notifications, build and deploy with `INDEXNOW_KEY`, then pass changed sitemap paths to `npm run indexnow -- /e-devlet-coktu-mu`. Use `--all` for an initial full submission. This script targets IndexNow participants. Manage Google indexing through Search Console.

## Reliability data and SEO monitoring

The sampler writes seven days of raw observations and a compact daily summary in the same atomic `DATA_DIR/history.json` file. Keep this directory on persistent storage. The first start replays the available classified samples. Older boolean observations are excluded. A timestamp watermark prevents duplicate samples on restart. Use one writer per data directory.

`GET /api/history/{slug}` includes `periods` for the last 30 and 90 complete days in Türkiye (UTC+3), excluding today. Each conclusive check contributes at most one sampling interval to coverage. Below 95% coverage, availability, incident count and mean response time are null. This is a publication threshold chosen for this project. Availability is the successful share of conclusive HTTP checks, not a continuous uptime guarantee. Mean latency uses successful checks with recorded latency. Unknown observations and gaps break failure runs. An incident is counted on the second consecutive failure, even across midnight. Only a timely successful sample establishes recovery. User reports do not affect these figures.

The detailed timeline shows at most five incidents in the seven-day raw window. A longer incident may already have been in progress at the first retained sample. Rebuilding from an old raw-only backup cannot recover expired history.

Run `node scripts/seo-health.js` to review production without triggering external service checks. It fetches the public sitemap, robots rules, redirect and 404 examples and canonical HTML sequentially. Inspect the JSON report and exit code. A nonzero exit means findings or an incomplete crawl. Compare against the deployed version before treating missing local changes as regressions.

Codex runs the read-only technical review daily, Search Console performance on Mondays, competitor sampling on Tuesdays, content review on Wednesdays, mobile vitals on Fridays, SEO summaries on the first and reliability drafts on the third. These jobs are local to the scheduled desktop session and independent of the deployed server. Private Google data requires an accessible signed-in session. The existing indexing queue is managed separately.
