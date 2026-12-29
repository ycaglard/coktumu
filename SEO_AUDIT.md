# Technical SEO audit — sitecoktu.com

**Revision cff9217 · Repository and local production build · Turkish**

The public directory is crawlable in the local build. The principal weakness is the answer to “çöktü mü?” A crawler can discover every service and read its FAQ without ever receiving the latest observation. Prioritize accurate, timestamped information in the first response before expanding the directory.

**No confirmed P0.** P0 means a critical outage or widespread loss of indexability. P1 means high impact on primary content or discovery, P2 a material template or delivery issue, P3 localized polish or prevention. S means up to one engineering day, M two to four, L five or more. Estimates include focused tests and exclude field-data collection. Related findings share work.

## Scope and measured baseline

Reviewed the tracked project across Vite, Vue routes and views, SEO helpers, catalog, assets, Node serving and sampling, deployment configuration, build and submission scripts. Ran offline npm ci and npm run build with Node 26.15.0. Render specifies Node 22. Parsed built XML, HTML anchors, head fields and JSON-LD. Invoked the Node handler in process with the listener intercepted and remote probes disabled. These are application responses before any proxy. The repository pass used no live crawl, submissions, browser traces, field metrics or logs. A separate Search Console review follows. Indexability in the build describes eligibility. Search Console shows Google’s recorded indexing outcomes.

| Check | Result |
|---|---|
| Inventory | 1 home, 12 category, 160 detail pages. 173 distinct sitemap paths, all returned 200 with the corresponding absolute self-canonical. No noindex on those pages. |
| Links | Following root-relative anchors from / reached 25 other pages in one hop and the remaining 147 in two. Zero orphans or out-of-set internal anchor targets. Category navigation, breadcrumbs and up to six related links work without slider interaction. |
| Head and semantics | 173 distinct titles and descriptions, one H1 per page. Main landmarks, visible breadcrumbs on inner pages, article and FAQ headings on details. Category exception below. |
| Structured data | Parsed 345 JSON-LD objects including one WebSite, 172 BreadcrumbList, 12 ItemList and 160 FAQPage. FAQ text and markup use faqFor, lists use the same catalog order. Syntax and source correspondence do not establish search feature eligibility. |
| Rendering | package.json runs Vite client and SSR builds then scripts/prerender.js writes static documents via src/entry-server.js. src/main.js hydrates after router readiness. src/seo.js replaces managed head tags on navigation. App.vue defers theme controls and Home.vue defers ?k= until mount. No general empty-shell failure found. |
| URLs and errors | /site/e-devlet and /e-devlet-coktu-mu/ each returned 301 to /e-devlet-coktu-mu. /missing returned 404 with noindex, follow. /?k=social is UI state canonicalized to /. Keep internal discovery links on /kategori/… |
| Mobile, images and locale | index.html has viewport and lang=tr. tr_TR social locale and Turkish WebSite language agree. No alternate-language routes requiring hreflang. Responsive grids switch to one column. Decorative favicons have empty alt and explicit 40 or 56 px dimensions. Cards lazy-load, the detail hero loads normally. |

## Confirmed findings

All paths below use https://sitecoktu.com. **All** means the 173 canonical pages, **categories** means /kategori/:slug, **details** means /:slug-coktu-mu. Effects are expected risks, not measured ranking losses. Findings marked conditional describe a demonstrated code path whose production incidence is unknown.

### A01 · P1 · L — Primary status and history unavailable in static HTML

**All**, especially /e-devlet-coktu-mu. src/views/{Home,Category,SiteDetail}.vue call src/check.js after mount. Details initially say “Kontrol ediliyor…” and omit the history section. scripts/prerender.js disallows /api/ including /api/check/e-devlet and /api/history/e-devlet. A renderer honoring that rule cannot complete the primary answer. The metadata promises a current check and history, leaving generic copy to represent the result.

Serve a recent scheduled observation and compact history summary in HTML using server/index.js and server/history.js. Include observation time, scope and an explicit stale/unavailable state. Hydrate from identical data before refreshing. Keep active probes out of crawler requests. Verify raw HTML with JS off and API blocked, then compare hydrated text and check fresh, expired and empty data.

### A02 · P1 · M — Results can misrepresent availability

**All**, including /kategori/spor and /google-coktu-mu. server/index.js isUp accepts final 403, 404 and 429 as working. That establishes a responding host but the detail claims the service works. Category.vue reports all working when checks finish with only unknowns. Home.vue does the same for mixed up and unknown with no down. SiteDetail.vue reuses state across slugs and src/check.js writes late responses without the slug guard used for history. A slow previous check can replace the new service's result. These conditional errors can put incorrect answers in rendered text and future snapshots.

Separate reachability from service health, classify inconclusive responses, count unknowns explicitly and cancel or discard obsolete requests. Align labels and src/seo-data.js FAQ. Test all-unknown, mixed, blocked, missing, timed-out and failed responses, then navigate A → B and resolve A last. Only B's data should remain.

### A03 · P1 · S — Discovery files served as binary

/robots.txt and /sitemap.xml both returned 200 application/octet-stream in the handler. server/index.js mime and mimeOf omit .txt and .xml. The generated bodies are readable and robots points at the correct sitemap. Generic binary delivery risks parser compatibility, especially for robots. No rejection was observed. The optional /<INDEXNOW_KEY>.txt shares the issue.

Send text/plain and application/xml respectively with UTF-8. Test GET headers and decoded bodies at origin and edge, parse XML and check crawler fetch reports. Validate the key response privately if enabled.

### A04 · P2 · S — File aliases and router disagree

server/index.js serveStatic serves /index.html and /kategori/spor/index.html as 200, with the same rule for every detail directory. src/router/index.js only recognizes clean routes. These aliases initially self-identify with the clean canonical but match the client catch-all, whose src/seo.js head update removes the canonical and sets noindex. /404.html itself also returns 200 with error content. This creates duplicate fetches and conflicting prerender and client signals. Browser mismatch symptoms remain untested.

Permanently redirect known index aliases directly to their clean counterparts, return 404 for direct /404.html and preserve the real missing-page handler. Verify every alias, including /e-devlet-coktu-mu/index.html, with redirects disabled, then follow once and check the hydrated head.

### A05 · P2 · S — Unreliable sitemap modification dates

/sitemap.xml, all entries. scripts/prerender.js uses the same UTC build date for every lastmod even on unchanged rebuilds. Live observations change independently. This weakens the value of recrawl hints. Omit lastmod until reliable significant changes can be tracked per URL. Compare two unchanged builds across dates and one isolated content edit. Only genuinely affected entries may advance.

### A06 · P2 · M — Homepage requests all services on mount

/ and /?k=… . Home.vue checkAll queues 160 checks with eight concurrent workers in src/check.js while only 13 cards initially show. server/index.js limits workers to 15 and caches for 30 seconds. The global summary waits for every result. Offscreen requests can compete with visible data and delay useful feedback on mobile. This is not a measured INP failure.

Use the A01 snapshot for aggregate counts, refresh visible entries first and cancel obsolete work on exit. Verify a cold waterfall has no full-catalog probe burst and that changing category and refreshing still work.

### A07 · P2 · M — Decorative rendering adds substantial mobile work

/ . src/components/CategoryIcon.vue imports src/icons3d.js on mount for the slider. The shared dynamic chunk is 549.35 kB minified, estimated 137.28 kB gzip versus 154.88/57.23 kB for the entry. It loads once, with scenes for all categories and an animation loop. Reduced motion suppresses rotation but still loads the module. This may compete with interaction and rendering.

Show static icons initially, defer 3D until requested and pause offscreen animation. Compare cold mobile transfer, long tasks and interaction traces with and without enhancement. Check reduced motion and WebGL failure.

### A08 · P2 · S — History insertion may shift visible content

Details such as /netflix-tr-coktu-mu. src/views/SiteDetail.vue inserts the entire history section above the about section only after fetch. Status metadata also expands. The insertion is confirmed, CLS impact depends on timing and viewport. Render a stable summary region with A01, reserve chart space and constrain variable outage lists. Record layout shifts on delayed success, failure and recovery at phone and desktop widths.

### A09 · P2 · M — Repetitive service copy and FAQ

Details. src/sites.js fromCompact appends a shared closing sentence to 158 descriptions. src/views/SiteDetail.vue prints keyword lists including “dizi film izle” on /netflix-tr-coktu-mu. src/seo-data.js creates four mostly shared FAQ patterns per detail. Distinct intros and URLs exist, but limited service-specific evidence in A01 increases similarity and reduces usefulness. No duplicate-content penalty is established.

Replace keyword lists and filler with specific checks, observed incidents and useful troubleshooting. Keep only relevant visible questions and matching JSON-LD. Pilot one category, compare visible text after removing names and shared chrome, validate schema and monitor selected canonicals and impressions before expanding. Effort covers the pilot.

### A10 · P3 · S — Category cards skip a heading level

Categories, e.g. /kategori/haber. src/views/Category.vue goes from H1 directly to src/components/SiteCard.vue H3 before later H2 sections. This obscures the list hierarchy for assistive navigation. Add a descriptive H2 above the grid or parameterize card headings. Inspect heading outlines on categories and preserve Home.vue's H2 → H3 structure.

### A11 · P3 · S — Small, inaccessible slider controls

/ . src/views/Home.vue uses clickable list items and aria-hidden clickable 6 px dots. Arrow buttons and category links provide alternatives, so discovery remains intact. Direct selection is difficult by touch and keyboard. Use named buttons with generous hit areas, or make dots purely decorative. Test focus, selection and swipe at 320 and 390 px without losing category links.

### A12 · P3 · S — Snippet copy repeats terms

Categories and details. src/seo-data.js repeats “çöktü mü?” as query and brand in titles. /kategori/sosyal-medya-arama has a 182-character description repeating the live-status idea. This can crowd out distinguishing information. There is no fixed failure threshold. Test concise Turkish titles and front-load useful specifics. Recheck uniqueness and compare displayed snippets and query-level CTR at similar positions.

### A13 · P3 · S — URL stability depends on display names

Details and legacy /site/:slug. src/sites.js derives most slugs from names and only warns on duplicates in development. scripts/prerender.js writes sequentially and server/index.js redirects only currently known slugs. A rename can lose existing links, and collisions can overwrite output. No current collisions found. Persist public slugs, keep a retired-path redirect map and fail builds on duplicate or unmapped paths. Test a rename and an intentional collision against a saved URL inventory.

## Google Search Console follow-up — 29 December 2026

| Report | Observed for sitecoktu.com |
|---|---|
| Page indexing, updated 25 December | 27 indexed and 149 excluded across all known pages. 146 were “Discovered – currently not indexed” and three were redirects. “Crawled – currently not indexed” showed zero. |
| Sitemaps | Google reported success for https://sitecoktu.com/sitemap.xml, last read 22 December, with 173 discovered pages. |
| Homepage inspection | Indexed. Smartphone Googlebot fetched it successfully on 18 December. The declared and Google-selected canonical were both the homepage. No referring sitemap was shown in this inspection record. |
| /e-devlet-coktu-mu inspection | Google reported the URL as unknown, with no detected referring sitemap or page in that record. A successful sitemap report and a per-URL inspection can reflect different processing times. |
| Core Web Vitals overview | Search Console displayed no data for mobile or desktop. |

### Submitted sitemap URL reconciliation

The sitemap-filtered report, updated 25 December 2026, showed **27 indexed and 146 discovered but currently unindexed**. The three redirect exclusions were outside the submitted sitemap report. The export contained 146 distinct URLs, all of which match the repository’s generated sitemap. **139 are service pages and seven are categories.** See [the complete URL list](SEO_UNINDEXED_SITEMAP_URLS.csv). The dashboard showed no last crawl for displayed rows. The CSV export represents the missing crawl date as 1970-01-01, which was omitted from the cleaned list.

| Priority URL | Sitemap-filtered report | Individual URL Inspection |
|---|---|---|
| /e-devlet-coktu-mu | Discovered, currently unindexed | URL unknown to Google |
| /netflix-tr-coktu-mu | Discovered, currently unindexed | URL unknown to Google |
| /instagram-coktu-mu | Discovered, currently unindexed | URL unknown to Google |
| /kategori/kamu-hizmetleri | Discovered, currently unindexed | URL unknown to Google |

Live tests on 29 December 2026 passed for all four priority URLs above. Google’s inspection tool fetched each page successfully, reported crawling and indexing allowed, and found the expected self-canonical. The live tests do not determine Google’s selected canonicals. The stored records still showed the four URLs as unknown to Google. This rules out a fetch or indexing-directive block at the time of the tests on these URLs.

The two reports both indicate the sampled pages are unindexed. Their discovery descriptions differ. These views do not establish when Google will crawl or index each URL.

Search Console accepted 11 individual indexing requests, including the four priority pages, all seven excluded category URLs and Akbank. The next request, for /a101-coktu-mu, was rejected because the daily quota was exceeded. The URL export records 11 accepted, one quota rejection and 134 not attempted in this batch. Accepted means Google queued the URL for crawling. The sitemap remains submitted for all 146.

### A14 · P1 · M — Most known URLs await crawling or indexing

**Confirmed property outcome.** The 146 discovery exclusions warrant investigation. The all-known-pages denominator includes redirects and is distinct from the 173 sitemap URLs. Search Console confirms Google processed the sitemap, so A03 remains a delivery correction with no demonstrated ingestion failure. The reports do not establish a single cause for the indexing gap.

**Affected routes and files.** Potentially categories and details. Confirm coverage using the submitted sitemap filter and Googlebot logs. Check server/index.js response delivery, scripts/prerender.js sitemap output and src/views/{Home,Category,SiteDetail}.vue for crawlable links and useful first-response content.

**Impact and fix.** Excluded pages cannot earn Google Search impressions while excluded. Reconcile the sitemap with exclusion examples, then inspect a sample across templates. Resolve any demonstrated fetch, rendering or discovery failures and improve the first-response status content under A01. Verify with fresh inspection records, sitemap-filtered indexed counts and Googlebot requests over subsequent recrawls.

## Production verification queue

These are hypotheses or missing measurements. Priority is for investigation. Effort covers verification unless stated. Promote widespread failures to P0.

| ID | Scope and repository evidence | Possible impact | Verification and action if confirmed |
|---|---|---|---|
| V01 P1 S | All, robots and sitemap. render.yaml sets the apex HTTPS origin. src/seo-data.js uses a build variable. server/index.js has no host or scheme enforcement. | Alternate hosts or an incorrect build origin could split signals. | GET HTTP, www, apex and any assigned Render hostname. Check TLS, redirect hops, X-Robots-Tag, robots, sitemap, canonical and og:url. Enforce a single HTTPS destination at the edge and validate the build origin. |
| V02 P1 S | All, especially details. src/main.js hydrates and src/seo.js rewrites the head. render.yaml health check only tests /api/sites. | A broken deploy or hydration could leave missing HTML, stale schema or unintended noindex despite a healthy API. | Compare raw and rendered pages in browser and URL Inspection. Check search-selected canonical, crawl reports, sitemap processing and logs. Validate breadcrumbs and FAQ against visible content. Gate deploys on HTML smoke tests and fix any divergent route or head data. |
| V03 P2 M | All. server/index.js send has no compression, assets are immutable for a year and HTML caches for 300 seconds. server/history.js serializes and saves synchronously. | Edge compression is unknown. Transfer or sampling stalls may delay LCP. HTML caching could outlive A01 observations. | Check Content-Encoding and Vary with compression negotiation, cache age and TTFB during scheduled saves. Enable edge compression if missing, move persistence off the request loop if traces warrant and cap HTML freshness by snapshot age. |
| V04 P2 M | All templates. A06–A08, src/style.css fixed theme control, SiteCard.vue nowrap badges and src/check.js external Google favicon URLs. | Unknown mobile overlap, image failures, main-thread delays or layout shifts. | Test long Turkish names, enlarged text and blocked images at 320–430 px. Record mobile and desktop field p75 LCP, INP and CLS separately. Wrap labels, reserve control space or cache permitted icons locally if needed. |
| V05 P3 S | Optional key path and sitemap URLs. scripts/indexnow.js submits the full sitemap. render.yaml leaves key provisioning external. | Key mismatch or stale deployment may invalidate notifications. No evidence the integration is enabled or failing. | If used, compare deployed key body privately with configured value and check prior submission responses. Synchronize build and submission configuration, send changed URLs only. No submission needed for this audit. |

**Assumptions.** The intended production path is the Render build and Node start command. Vite preview is not the HTTP reference. The site targets Turkish readers and current service reachability is the main search intent. Search demand, actual indexing, snippet rewrites, traffic changes and field performance cannot be inferred from this checkout.
