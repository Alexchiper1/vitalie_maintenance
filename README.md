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

The validator checks HTML structure, internal links and fragments, local assets, form labels, unique titles and descriptions, canonical URLs, JSON-LD and sitemap coverage. It does not submit the contact form or verify third-party account access.

## Verification on 30 November 2026

- All 15 HTML pages passed the structural validator; all 13 indexable pages are represented in the sitemap.
- All pages were loaded at a 390px mobile viewport with no detected horizontal overflow. Representative homepage, enquiry, contractor, portfolio, area, project and painting pages also passed overflow checks at 320px, 768px and 1280px.
- Service-menu opening and closing, mobile navigation, contractor form preselection, field labels and gallery navigation were checked in the browser. Gallery Escape handling restores focus to the opening button. No browser console errors were observed in these checks.
- JavaScript syntax and `git diff --check` passed. The six main photo derivatives total 103,336 bytes versus 185,202 bytes for their originals, a reduction of about 44%.
- Production redirects could not be confirmed: a direct request to the public `.html` contact URL returned HTTP 403 to the checking client. This does not establish how the host responds to an ordinary visitor. The local checks do not establish rankings, production delivery, Core Web Vitals or a Google rich-result outcome.

## Content and search setup

- The homepage introduces domestic renovations and construction site teams. Six established service pages retain their URLs.
- `construction-site-painting-tiling-dublin.html` describes site packages and additional team support. Availability and programme are agreed for each job.
- `areas-we-cover.html` describes the actual service area without inventing offices or publishing duplicate town pages.
- `bennetstown-dunboyne.html` contains the owner-confirmed completion and location only. Add the actual scope, completion date and authorised project photographs when available; existing gallery photos are not presented as Bennetstown photos.
- Every page includes consistent business contact details, public social links and business structured data. Service pages also describe their service in JSON-LD. No self-serving aggregate rating is included.
- Existing customer comments from `data/reviews.json` are shown without stale relative dates or a claimed current review count.
- `robots.txt` links to the sitemap. The thank-you and privacy pages use `noindex, follow` and are omitted from the sitemap.
- Original gallery photos are retained. Main presentation images use compressed WebP copies in `images/optimized`.
- The existing FormSubmit destination is preserved. Contractor enquiry links preselect the site option. Budget is optional. The form includes a honeypot and leaves the provider's default CAPTCHA protection enabled. Delivery/activation must be confirmed with an authorised real enquiry after publication.

## Publish through Netlify

The owner confirmed that Netlify hosts the domain. `netlify.toml` builds with `node scripts/build.cjs` and publishes `dist`. The build copies public website files only, excluding Git metadata, documentation and development scripts. It disables Pretty URLs to retain the `.html` canonical format. Run the build before a manual upload of `dist` to the existing site. Do not create a second site or change the domain configuration.

The project is connected in Netlify to `Alexchiper1/vitalie_maintenance` on GitHub. Publishing the updated source to the configured production branch allows Netlify to build the website from this configuration. Confirm the resulting deployment in Netlify; a successful Git push alone does not establish that production publication succeeded.

After deployment, verify that canonical URLs return successfully and that the host does not redirect `.html` URLs to a different preferred URL. If the host uses extensionless URLs, update canonicals, structured data and sitemap together. Check HTTPS, www/non-www and HTTP redirects on the host; these cannot be enforced by HTML alone.

## Remaining work in business accounts

1. Verify or update the Google Business Profile with accurate business name, phone, website, service area, genuine categories and services. Use the correct service-area setup if customers do not visit the business address. Add genuine project photos and request honest customer reviews.
2. Verify the domain in Google Search Console, submit `/sitemap.xml`, inspect the homepage and new contractor page, and request indexing where appropriate. Review impressions, enquiries and relevant Dublin/Meath searches after indexing.
3. Test published pages with Google's Rich Results Test and PageSpeed Insights. Structured data makes information clearer; eligibility and search display remain Google's decision.
4. Keep contact details and the website link consistent on LinkedIn, Facebook, Instagram, TikTok and YouTube. Share factual, location-specific project updates with a relevant service link. No social accounts were edited and no posts were sent as part of this change.
5. Expand the Bennetstown page with approved evidence. Add further project pages when there is distinct completed work to describe, rather than generating repetitive keyword pages.

Google explains that no technique guarantees first place and that changes can take time to appear: https://developers.google.com/search/docs/fundamentals/seo-starter-guide. Local results also depend on relevance, distance and prominence: https://support.google.com/business/answer/7091.
