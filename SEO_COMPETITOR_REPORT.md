# Competing for “{website} çöktü mü?” in Türkiye

29 December 2026 · sitecoktu.com · implementation baseline `2ee5a87`

**Treat each service page as a search landing page.** Plan around a visitor typing “Instagram çöktü mü?” and landing directly on the Instagram page. The expected majority share of brand-plus-outage searches is a planning assumption. Validate it against Türkiye query impressions and clicks once coverage improves.

## Priorities for direct search traffic

1. **Measure service coverage first.** The December 25 export contains 139 of the 160 service URLs. That implies only 21 of 160 service pages indexed (13.1%) in that snapshot, assuming the same published inventory. Track this separately from categories and the homepage. Recheck current coverage before comparing rankings.
2. **Give each service one durable landing page.** The existing title and H1 already lead with the service name and “çöktü mü?”. Keep established URLs. For aliases, use the common Turkish name in the heading when supported by queries, keep the alternate name in natural copy and clarify the tested endpoint. Avoid parallel pages for “bugün”, “şu an” and spelling variants.
3. **Answer the question on the first mobile screen.** Put the latest observed result, time in Türkiye, exact service component and a short recent-history summary above general descriptions. Follow with help for the specific failure. Show a precise unknown state when the evidence is insufficient.
4. **Improve discovery outside the first slider category.** The built homepage links directly to 13 services, all in the first category. Instagram and YouTube already have those links. e-Devlet, Netflix and Akbank depend on deeper navigation. Add a small server-rendered cross-category list with stable links to priority services alongside any temporary incident list. Select pages using observed query demand and editorial priorities. Keep category links to the full directory.
5. **Pilot before investing in new data sources.** Start with e-Devlet, Akbank and Instagram. Compare access, impressions and click-through by service. Add regional probes or user reports where searchers repeatedly ask about functions a homepage probe cannot measure.

| Target query | Existing canonical | Recommended first-screen treatment |
|---|---|---|
| Instagram çöktü mü | /instagram-coktu-mu | Keep the existing H1. Distinguish web access from messages, feed and Reels. |
| e-Devlet çöktü mü | /e-devlet-coktu-mu | Keep the existing H1. Separate portal access, sign-in and agency transactions. |
| Akbank çöktü mü | /akbank-coktu-mu | Keep the brand-led H1. Label the observed component “Akbank web sitesi” beside the result. |
| Netflix çöktü mü | /netflix-tr-coktu-mu | Test “Netflix çöktü mü?” with “Türkiye” in the title suffix, replacing “Netflix TR” in the question. |
| WhatsApp çöktü mü | /whatsapp-web-coktu-mu | Test “WhatsApp çöktü mü? WhatsApp Web erişim durumu”. Explicitly state that mobile message delivery is unverified. |
| Twitter çöktü mü / X çöktü mü | /x-twitter-coktu-mu | Compare both names in Search Console. Lead with the stronger variant and mention the other name once on the same page. |

**Primary scorecard.** In Search Console filter Web search to Türkiye, segment by device and keep service landing pages ending in `-coktu-mu`. Start with the query regex `(?i)^.+\s+(çöktü|coktu)\s*(mü|mu)[?]?$`. Review matches for actual brand names and group spelling variants by canonical page. Compare matching clicks and impressions with all visible queries under the same filters, then repeat across the property to test the majority assumption. Report hidden query data as a limitation. Track the share of matching clicks landing on the intended service URL, plus CTR at comparable positions. Flag cases where a category or another service repeatedly earns impressions for that brand.

## What appeared in search

I searched six Turkish phrases individually and reviewed the first six returned web results for each, including duplicate and alternate-language URLs. The table links representative results. This sample captures result types and page features. It does not establish fixed Google Türkiye rankings, market share, or the cause of a ranking. Device, location and incident timing can change the results. Sitecoktu.com did not appear in those 36 result slots.

| Search phrase | Competitor evidence | What to put on our existing page |
|---|---|---|
| e devlet çöktü mü | [24 Saat Gazetesi](https://www.24saatgazetesi.com/e-devlet-giris-sorunu-mu-var-e-devlet-neden-acilmiyor) covers a dated login incident. [Rawstatus](https://rawstatus.net/durum/e-devlet-10649d08) distinguishes portal, authentication and agency services. | `/e-devlet-coktu-mu` • Split guidance by “Ana sayfa açılmıyor”, “Giriş yapamıyorum” and “Kurum işlemi açılmıyor”. Link to the real institution pages we already monitor, such as SGK and MHRS. |
| Akbank çöktü mü | [Sorun24](https://www.sorun24.web.tr/durum/akbank) displays report volume alongside a prior average. [Uptizm](https://uptizm.com/tr/status/akbank) documents incident timing, regional probes and uncertainty. | `/akbank-coktu-mu` • Label the observation “Akbank web sitesi”. Distinguish website, mobile login and transfer problems. Link to verified bank communications, and never ask for account or transaction details. |
| Instagram çöktü mü | [Entireweb](https://www.entireweb.com/tr/status/instagram) shows Türkiye report windows, geography and past outages. [Sorun24](https://www.sorun24.web.tr/durum/instagram) also appeared. | `/instagram-coktu-mu` • Let visitors distinguish feed, login, messages and video issues. Compare web response with recent reports when sufficient evidence exists. |
| WhatsApp çöktü mü | [Downdetector](https://downdetector.tr/durum/whatsapp/) and its [map](https://downdetector.tr/durum/whatsapp/harita/) address user-reported symptoms and geography. | `/whatsapp-web-coktu-mu` • The current probe measures web.whatsapp.com. Focus on QR pairing, linked devices and web access. Explain what a successful web response says about mobile message delivery. |
| Netflix çöktü mü | [Netflix Help](https://help.netflix.com/tr/is-netflix-down) provides the provider’s own incident notice and error-code help. [Downdetector](https://downdetector.tr/durum/netflix/) offers independent reports. | `/netflix-tr-coktu-mu` • Link the official status page beside our observation. Focus on playback, single-title failures and device comparison. Test “Netflix çöktü mü? Türkiye erişim durumu” as the title while keeping the existing URL. |
| YouTube çöktü mü | [Entireweb](https://www.entireweb.com/tr/status/youtube) combines historical incidents and connectivity data. [APIproof](https://apiproof.com/tr/status/youtube/) also appeared. | `/youtube-coktu-mu` • Separate homepage reachability, playback, live broadcasts and uploads. Add a comparison between a single affected video and a broader pattern. |

## The constraint to address first

The [25 December sitemap export](SEO_UNINDEXED_SITEMAP_URLS.csv) placed all six pages among 146 discovered but unindexed URLs out of 173 submitted. The remaining 27 were indexed. The [audit](SEO_AUDIT.md) records successful live tests for e-Devlet, Instagram, Netflix and the public services category. A live pass indicates current eligibility. Check each URL’s stored result for the last crawl and Google-selected canonical before interpreting low impressions as a ranking problem. [Google URL Inspection](https://support.google.com/webmasters/answer/9012289/)

The pushed code renders the scheduled observation and history in HTML. Its default is a five-minute interval, a ten-minute freshness limit and seven days of retained samples. Two consecutive failed scheduled samples establish an outage in the history. Unknown observations are excluded from availability. A homepage GET from one monitoring server cannot establish whether logins, mobile apps or payments work throughout Türkiye. See [sampling](server/index.js), [history](server/history.js), [service descriptions](src/sites.js) and [current guides](src/service-guides.js). Deployment and production rendering still need confirmation.

## Implementation order

| Priority and effort | Action | Evidence of completion |
|---|---|---|
| P1 · ½–1 day | Check the deployed revision and raw mobile HTML for all six URLs. Test canonical, status age, HTTP code, observation scope, outage list and navigation links with JavaScript off. Compare live inspection and stored index records. | A dated row per URL with response, last crawl, selected canonical and current index state. Investigate missing crawls using Crawl Stats and host logs. |
| P1 · 2–3 days | Improve the answer above the fold in `src/views/SiteDetail.vue`. Show the monitored hostname, time in Türkiye, last successful response and latest confirmed incident or explicit coverage gap. Explain how a single check differs from sustained failure. Publish a short methodology with probe region, sampling policy and limitations. | Every displayed claim traces to a sample or a named source. Test cold start, aged data, interrupted history, recovery and blocked probes. |
| P1 · 2–4 days | Expand the first three guides in `src/service-guides.js` and put a contextual link on the relevant category page. Add one small homepage list of recently affected services, linked in HTML and ordered by verified incident time. | All three pages have distinct help paths. The homepage links lead to canonical pages and drop expired incidents. Compare crawl dates before and after. |
| P2 · 1–2 weeks | Pilot a second probe from a documented Turkish network alongside the existing monitor. Save region, result, latency and timestamp separately. Show disagreement explicitly and alert on monitor failure across unrelated sites. | Verify matching failures, one-region failures and one-region timeouts with fixtures. Publish regional claims only for regions actually sampled. |
| P2 · 1–2 weeks | Pilot anonymous symptom reports on Instagram. Use fixed choices, deduplication, rate limits and time windows. Separate report counts from HTTP measurements. Start with counts and sample size. Add anomaly labels only after establishing a time-of-week baseline and measuring false positives. | No reports displays “Henüz bildirim yok”. Sparse reports never trigger a nationwide claim. Track abuse, valid reports and overlap with observed incidents. |
| P3 · after the pilot | Retain compact incident summaries beyond seven days. Offer a 30- or 90-day timeline once enough observations exist. Publish a separate incident article only when a verifiable chronology and useful updates justify its own URL. | History identifies actual coverage dates and gaps. Incident articles cite primary sources, show resolution times and link back to the evergreen page. |

Effort estimates assume one engineer and an existing deployment pipeline. Regional hosting and moderation costs need separate pricing.

### Turkish copy to test

Example for a successful e-Devlet homepage observation. Substitute actual timestamps and only display an HTTP code returned by the monitor.

> **e-Devlet çöktü mü?**  
> turkiye.gov.tr ana sayfası son kontrolde yanıt verdi (HTTP 200).  
> Son kontrol · {tarih ve saat} TSİ  
> Bu kontrol giriş ekranını veya kurum işlemlerini kapsamıyor.  
> **Nerede sorun yaşıyorsunuz?** Ana sayfa · Giriş · Kurum işlemleri

For an inconclusive check use “Son kontrolde erişimi doğrulayamadık.” For reports with insufficient volume use “Genel bir kesinti olup olmadığını söylemek için yeterli bildirim yok.” Avoid recovery estimates without a provider statement. Keep the canonical stable across “çöktü mü”, “neden açılmıyor”, “giriş sorunu” and “son dakika” variants unless the intent and evidence justify separate pages. [Google’s guidance on helpful content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content)

## How to measure the pilot

1. **Release day** — Save the six URL Inspection results and the prior 28 days of Search Console web performance for Türkiye. Break down mobile and desktop, page and query. Group “çöktü mü / çöktü mü bugün”, “açılmıyor / giremiyorum”, “kesinti / sorun var mı” and service-specific symptoms. Record zero-impression pages explicitly.
2. **Days 7 and 14** — Check the six stored inspection records, canonical selection, last crawl and sitemap totals. Compare regular Googlebot visits with inspection-tool requests. If a page remains undiscovered in inspection, verify internal links and server logs. Repeated indexing requests do not speed crawling. [Google recrawl guidance](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl)
3. **Day 28 after indexing** — Compare impressions, clicks, CTR at comparable positions, and number of distinct symptom queries against the previous comparable window. Use Netflix, YouTube and WhatsApp Web as directional comparisons while their content stays stable. Compare outage days separately from ordinary days. For newly indexed pages, use the first 28 indexed days as the baseline.
4. **Expansion decision** — Expand guides when the pilot shows sustained relevant impressions and helpful interactions on ordinary days. For impressions with weak CTR, test one title or description at a time. For no crawl, investigate discovery and reliability. For crawled exclusions, inspect canonical selection and the evidence and originality on each page. Measure mobile field performance when traffic permits.

The first decision is whether Google can index and regularly revisit the pilot pages. The next is whether visitors find a clearer explanation of the exact failure than the other results give them.
