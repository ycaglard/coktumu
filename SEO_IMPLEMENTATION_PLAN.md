# SEO implementation plan

Use [the audit](SEO_AUDIT.md) for evidence, affected templates and effort. This is a proposed sequence. No application changes or production submissions are part of the audit.

## Local implementation status

| Scope | Implemented in the working tree |
|---|---|
| A01–A02, A08 | Accurate scheduled observations, timestamps and outage history in the initial HTML, with explicit stale and unknown states. Hydration reuses the same payload. The history section reserves room for its summary. |
| A03–A05, A13 | Correct robots and sitemap MIME types, one-hop redirects for known aliases, real 404 responses for error pages, no synthetic sitemap dates and stable public slugs. Build tests guard published paths and require a final destination for retired URLs. |
| A06–A07, A10–A11 | Scheduled status reads replace automatic homepage probes. Manual refresh applies to the selected category. Static icons load first and 3D is opt-in. The slider supports keyboard navigation and the category pages have a heading for their service list. |
| A09, A12 | Removed repeated descriptions, keyword lists and templated FAQs. Added 13 service-specific guides, including the streaming category pilot. FAQ JSON-LD is limited to visible guides. Titles and descriptions are shorter and remain unique across the catalog. |
| V02, V04, V05 | The Render build runs SEO regression tests, and the health check uses the homepage. Favicons retain their dimensions and have a local fallback on error. IndexNow checks the deployed key and accepts specific changed paths. |

Run `npm test` to build and validate the 173-page catalog. Production follow-up remains open for edge and alternate-host behavior, Google-selected canonicals and indexing, crawl logs, field Core Web Vitals, and optional IndexNow delivery. Evaluate the first service-guide cohort before expanding service-specific copy.

## 0 · Establish a release baseline

**Platform and SEO · V01–V05** — Start production checks before changing templates. Run the Render build under Node 22 in CI with a fixed production origin. Use a disposable history store and stub outbound probes in tests. Save sitemap paths, HTML, response headers, rendered DOM, console warnings and mobile traces. Export search coverage, query and page metrics when access is available.

**SEO · A14** — The submitted sitemap report showed 27 indexed pages and 146 discovered but currently unindexed as of 25 December 2026. The [URL export](SEO_UNINDEXED_SITEMAP_URLS.csv) matches the repository-generated sitemap. Individual inspections showed e-Devlet, Netflix Türkiye, Instagram and the public services category as unknown to Google. Live tests passed on all four priority pages, including successful fetch, crawl and indexing permission, and the expected declared canonical. Request indexing once per priority URL as a small pilot. Leave the processed sitemap in place for the broader set. Review Crawl Stats and production logs for Googlebot requests, timeouts and 5xx responses, then compare sitemap-filtered counts after recrawl. If priority URLs are crawled but remain unindexed, inspect the Google-selected canonical where available and prioritize the service-specific HTML improvements in phases 2 and 4.

Stop rollout for any P0 such as a global noindex, primary host failure, broad 5xx or a sitemap pointing at the wrong domain. Restore the last healthy build or edge configuration, then rerun checks. No such incident was confirmed locally.

## 1 · Correct HTTP delivery and protect URLs

**Platform · A03, A04, A05, A13** — Ship the MIME correction first. Build a route manifest from the same catalog as src/entry-server.js. Check unique slugs, category membership, valid route round trips and URL removals before writing files. Freeze existing paths. Map retired paths directly to final destinations. Normalize known aliases before static lookup, preserving supported query state. Omit synthetic lastmod. Keep /api/ restricted while it can initiate checks.

| Request | Release assertion |
|---|---|
| /robots.txt, /sitemap.xml | 200, UTF-8 text/plain and application/xml respectively. Sitemap reference, origin and manifest agree. |
| /, /kategori/spor, /e-devlet-coktu-mu and every manifest path | 200 HTML, exactly one matching canonical, title, description and H1. No exclusion directive. |
| /site/e-devlet, /e-devlet-coktu-mu/, /e-devlet-coktu-mu/index.html | One permanent hop to /e-devlet-coktu-mu then 200. |
| /index.html, /kategori/spor/index.html | One permanent hop to / and /kategori/spor respectively. |
| /missing, /kategori/missing, /missing-coktu-mu, /404.html | 404 with helpful body, noindex and link home. |
| /?k=social | 200 with / canonical. No parameter URLs in XML. |

Run against the Node handler and repeat representative GETs through the edge. Keep the current clean URL set as a regression fixture, allowing reviewed additions and migrations. Roll back redirect rules independently if loops appear.

## 2 · Make results accurate before exposing them in HTML

**Backend and Vue · A02, then A01 and A08** — Agree on Turkish labels for observed response, confirmed failure, unknown and stale. Describe the single monitoring vantage point. Preserve the distinction between an inaccessible checker and an unreachable target. Guard all asynchronous writes by current request identity. Count unknowns separately in every rollup.

1. Test HTTP outcomes, mixed and all-unknown lists, timeouts, cache hits, rapid navigation and out-of-order completion. Review historical boolean samples before changing semantics. Do not silently reinterpret old observations.
2. Reuse the scheduled sampler. Store timestamped per-service results and precompute compact category totals and history summaries. Ensure scheduled cache hits do not silently create gaps. Keep network probes out of HTML requests.
3. Retain static routes, metadata and links. Add a server-rendered status fragment and safely serialized initial state from the same snapshot, or regenerate the matching HTML and state together after sampling. Keep history chart detail optional. Use identical timestamp formatting through hydration.
4. Define freshness against the configured five-minute interval. Proposed starting limit is two intervals including cache age. Never present expired data as current. Show explicit missing or stale copy on cold start and after sampler failure. Reserve layout space through refresh.
5. Compare JS-disabled HTML, blocked API rendering, normal hydration and SPA navigation. Require matching timestamps, no hydration warnings, stable headings and a usable fallback. Recheck after process restart and cache expiry.

Canary one category and representative details before all pages. Disable snapshot injection if stale observations, cache leakage across slugs or server latency regress. Retain corrected labels and a neutral fallback.

## 3 · Reduce mobile work

**Frontend and platform · A06, A07, A11, V03, V04** — Use the aggregate from phase 2. Remove automatic per-service fan-out, limit refreshes to visible data and abort obsolete work. Give the slider accessible static controls before adding optional animation. Defer Three.js until interaction and suspend work when hidden. Resolve measured compression, icon or overflow issues.

Compare at least three cold mobile runs per template under consistent throttling. Capture request counts, compressed bytes, main-thread tasks, layout shifts and time to first useful status. Require no automatic 160-request sweep, no initial 3D download, no obscured links or horizontal page scrolling, and operable controls with keyboard, touch and reduced motion. Check delayed history and unavailable favicons. Revert individual enhancements if interaction regresses.

Track p75 targets of LCP ≤ 2.5 s, INP ≤ 200 ms and CLS ≤ 0.1 by device over a 28-day field window. Use real-user instrumentation when public coverage is insufficient. Lab traces diagnose problems but cannot establish field success.

## 4 · Improve service pages and maintain coverage

**Content, SEO and Vue · A09, A10, A12, V02, V05** — Pilot /kategori/dijital-yayin and its linked services, including /netflix-tr-coktu-mu. Remove redundant query lists, write service-specific guidance and shorten repetitive snippets. Keep URLs stable. Correct category heading depth. Compare with an unchanged category before wider rollout.

- Crawl built HTML from / without JS. Require full manifest coverage within two clicks, no broken internal links and unique titles and descriptions. Baseline is 173 pages, not a hard-coded catalog limit.
- Parse every JSON-LD block. Compare breadcrumb order, list links and question/answer text with the visible page. Test home → category → detail → another detail → missing → home for lingering canonical, robots and schema tags.
- After release, review edge headers and errors immediately, then check crawl and sitemap reports after recrawl. At 28 days compare selected canonicals, indexed pages, impressions and CTR by template and query. Annotate real outages and ranking changes before attributing traffic differences to copy. Revert unsuccessful template experiments separately from HTTP fixes.
