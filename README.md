# Vitalie Maintenance website

Static website for Vitalie Maintenance Ltd at https://vitaliemaintenance.ie/.

## Preview and checks

No package install or build is required. From this checkout:

```powershell
node scripts/preview.cjs
```

Open http://127.0.0.1:8765/. Stop the server with Ctrl+C.

```powershell
python scripts/check_site.py
node --check Js/script.js
git diff --check
```

Before publishing:

```powershell
node scripts/build.cjs
node scripts/check_publish.cjs
```

The validator checks HTML structure, internal links and fragments, local assets, form labels, unique titles and descriptions, canonical URLs, JSON-LD and sitemap coverage. It does not submit the contact form or verify third-party account access.

## Verification on 30 November 2026

- All 15 HTML pages passed the structural validator; all 13 indexable pages are represented in the sitemap.
- All pages were loaded at a 390px mobile viewport with no detected horizontal overflow. Representative homepage, enquiry, contractor, portfolio, area, project and painting pages also passed overflow checks at 320px, 768px and 1280px.
- Service-menu opening and closing, mobile navigation, contractor form preselection, field labels and gallery navigation were checked in the browser. Gallery Escape handling restores focus to the opening button. No browser console errors were observed in these checks.
- JavaScript syntax and `git diff --check` passed. Project photos use original JPEGs where source resolution is limited and responsive, high-quality WebP copies for higher-resolution painting and conversion photographs.
- Production redirects could not be confirmed: a direct request to the public `.html` contact URL returned HTTP 403 to the checking client. This does not establish how the host responds to an ordinary visitor. The local checks do not establish rankings, production delivery, Core Web Vitals or a Google rich-result outcome.

## Content and search setup

- The homepage introduces domestic renovations and construction site teams. Six established service pages retain their URLs.
- `construction-site-painting-tiling-dublin.html` describes site packages and additional team support. Availability and programme are agreed for each job.
- `areas-we-cover.html` describes the actual service area without inventing offices or publishing duplicate town pages.
- `bennetstown-dunboyne.html` contains the owner-confirmed completion and location only. Add the actual scope, completion date and authorised project photographs when available; existing gallery photos are not presented as Bennetstown photos.
- Every page includes consistent business contact details, public social links and business structured data. Service pages also describe their service in JSON-LD. No self-serving aggregate rating is included.
- Existing customer comments from `data/reviews.json` are shown without stale relative dates or a claimed current review count.
- `robots.txt` links to the sitemap. The thank-you and privacy pages use `noindex, follow` and are omitted from the sitemap.
- Original gallery photos are retained. The homepage bathroom image is displayed at its native aspect ratio, capped at its 499px source width. Higher-resolution existing painting and conversion images are used for their service pictures. More detail in the bathroom/kitchen/tiling photos requires the original full-resolution camera files.
- The quote form uses the official FormSubmit AJAX endpoint with the existing destination. A valid provider acknowledgement is required before showing the confirmation page. The sending status appears immediately, duplicate clicks are blocked, slow requests show direct-contact alternatives, and an unconfirmed request retains the entered details. A 25-second client timeout does not prove that the provider failed to receive a request; the UI makes this uncertainty clear and never automatically retries. The existing honeypot is preserved. Without JavaScript, the native FormSubmit action and its default CAPTCHA flow remain available. Delivery/activation must be confirmed with an authorised real enquiry after publication. Run `node --test scripts/quote-form.test.cjs` for the mocked submission checks; these do not send messages or establish inbox delivery.

## Publish through Netlify

The owner confirmed that Netlify hosts the domain. `netlify.toml` builds with `node scripts/build.cjs` and publishes `dist`. The build copies public website files only, excluding Git metadata, documentation and development scripts. It disables Pretty URLs to retain the `.html` canonical format. Run the build before a manual upload of `dist` to the existing site. Do not create a second site or change the domain configuration.

The project is connected in Netlify to `Alexchiper1/vitalie_maintenance` on GitHub. Publishing the updated source to the configured production branch allows Netlify to build the website from this configuration. Confirm the resulting deployment in Netlify; a successful Git push alone does not establish that production publication succeeded.

After deployment, verify that canonical URLs return successfully and that the host does not redirect `.html` URLs to a different preferred URL. If the host uses extensionless URLs, update canonicals, structured data and sitemap together. Check HTTPS, www/non-www and HTTP redirects on the host; these cannot be enforced by HTML alone.

## Google and AI search work, 30 November 2026

The owner confirmed that Google Business Profile and Search Console already exist, and that the Bennetstown project was painting work. No quantities or dates were supplied, so these are not invented in the case study.

- Added a dedicated home renovation page and an About page with readable business identity, services, contact details and hours.
- Replaced the generic homepage and contractor H1 headings with descriptive service and location headings. Added internal links to the renovation, company and painting project pages.
- Added the existing contact hours to business structured data and primary visible project images to the sitemap. The sitemap now covers 15 indexable pages; privacy and thank-you pages remain excluded.
- The build generates permanent redirects from extensionless and trailing-slash variants to `.html` canonical URLs, and from `/index.html` to `/`. Internal home links use relative `index.html` URLs so opening a local file stays inside the project; on the hosted website, Netlify redirects that URL to `/`.
- Explicit robots rules allow OAI-SearchBot, PerplexityBot, Claude-SearchBot and Claude-User. These agents were already covered by the general allow rule; the named entries make the intended search/retrieval policy clear. They do not guarantee indexing or override Cloudflare enforcement.
- The live site prepends Cloudflare-managed robots rules. At audit time, Googlebot, Bingbot, OAI-SearchBot, PerplexityBot, Claude-SearchBot and Claude-User were not named in disallow groups; training and several other crawlers were blocked. Google-Extended was blocked, which is separate from Google Search crawling. Do not disable all bot protection or change training permissions merely to improve search eligibility. Review the relevant Cloudflare policy if a verified search crawler is being challenged.
- Added an optional enquiry-source field to the contact form. No analytics or advertising script was installed. Enquiry data can show which channels generate leads without inventing traffic or conversion numbers.

The public HTTP audit found working pages, sitemap and robots.txt; HTTP and www requests reached the preferred HTTPS non-www domain. Unknown paths returned a real 404. `/contact`, `/contact.html` and `/index.html` previously returned duplicate content with HTTP 200. Search-result snapshots still showed older page text; that does not establish Google's current index status. Search Console URL Inspection is required for that.

### Next actions in existing accounts

1. In Search Console, choose the property covering `https://vitaliemaintenance.ie/`. Open **Indexing → Sitemaps** and submit `https://vitaliemaintenance.ie/sitemap.xml`. Inspect the homepage, home renovation page, contractor page, painting page and Bennetstown page. Check Google's selected canonical and any exclusion reason before requesting indexing. Use the live test where appropriate. Submission is a discovery hint, not guaranteed indexing.
2. Export **Performance → Search results** for the last 3 months, including queries and pages. Compare non-brand service searches, impressions, clicks and enquiries. Prioritise pages already getting relevant impressions; no ranking or search-volume estimates were invented in this audit.
3. In Google Business Profile, confirm the actual business name, phone, website, hours, primary category, genuine additional services and service area. Use the service-area business setup if customers do not visit the business address. Add recent, authorised project photos and obtain honest customer reviews without incentives or review gating. Check the existing third-party directory listing labelled **Vital Maintenance**, which uses the business phone; correct it if it belongs to this business.
4. Verify the same site in Bing Webmaster Tools (it can import a verified Search Console property), submit the sitemap and inspect key URLs. IndexNow can be considered after verification; do not invent verification tokens or keys.
5. Review Search Console and actual enquiries after Google has recrawled. Keep a monthly record of organic enquiries, qualified leads, quotes sent, jobs won and revenue. Do not equate positions or social followers with clients.

Google AI Overviews and AI Mode have no additional special markup or AI-text-file requirements beyond ordinary search eligibility: https://developers.google.com/search/docs/appearance/ai-features. Search crawler references: https://developers.openai.com/api/docs/bots, https://docs.perplexity.ai/docs/resources/perplexity-crawlers and https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler.

## Remaining work in business accounts

1. Verify or update the Google Business Profile with accurate business name, phone, website, service area, genuine categories and services. Use the correct service-area setup if customers do not visit the business address. Add genuine project photos and request honest customer reviews.
2. Verify the domain in Google Search Console, submit `/sitemap.xml`, inspect the homepage and new contractor page, and request indexing where appropriate. Review impressions, enquiries and relevant Dublin/Meath searches after indexing.
3. Test published pages with Google's Rich Results Test and PageSpeed Insights. Structured data makes information clearer; eligibility and search display remain Google's decision.
4. Keep contact details and the website link consistent on LinkedIn, Facebook, Instagram, TikTok and YouTube. Share factual, location-specific project updates with a relevant service link. No social accounts were edited and no posts were sent as part of this change.
5. Expand the Bennetstown page with approved evidence. Add further project pages when there is distinct completed work to describe, rather than generating repetitive keyword pages.

Google explains that no technique guarantees first place and that changes can take time to appear: https://developers.google.com/search/docs/fundamentals/seo-starter-guide. Local results also depend on relevance, distance and prominence: https://support.google.com/business/answer/7091.

## Contact and photo fixes, 30 November 2026

Contact coverage explicitly includes all of Dublin, Greater Dublin, Kildare, Meath and surrounding areas. The contact page carries quote feedback and loads `Js/quote-form.js`; other pages do not make quote requests. The AJAX form keeps the visitor on the page until acknowledgement or an error rather than navigating through the provider's verification page. A diagnostic FormSubmit request confirmed success after 55.66 seconds; the old 25-second frontend timeout caused false delivery uncertainty. The form now posts directly to Netlify Forms, acknowledging capture before asynchronous email notification. Form detection is enabled on the existing Netlify project, and vitaliemaintenanceltd@gmail.com has confirmed the notification subscription. Native form submission works without JavaScript on the live site. JavaScript redirects local file preview submissions to the live host. The static form action must be a site-relative path for Netlify detection. Netlify submissions are available under Forms in the existing project.

The image changes preserve photographs of actual projects. Small source images are served directly rather than being recompressed a second time, and the bathroom hero is no longer enlarged and cropped into a fixed-height frame. No AI-generated project details have been introduced.


### Live quote verification

On 30 November 2026, the registered `quote-enquiry` form was submitted through the live contact page with clearly labelled test content and public business contact details. The browser reached the thank-you page, Netlify displayed one verified stored submission containing that test, and the notification titled “New quote request - Vitalie Maintenance Ltd” arrived in the business Gmail inbox. This verifies frontend submission, durable capture and notification delivery for that test; it is not an uptime or future email-delivery guarantee. The final implementation has eight automated checks covering payload, acknowledgement, duplicates, delays, timeout, errors, required fields and local-preview routing.
