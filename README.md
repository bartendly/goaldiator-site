# Goaldiator · public landing page

This standalone French-language project showcase for the Goaldiator fantasy football app contains only static public assets. No analytics, account code, cookies set by this site, backend, dependencies, or running service. Do not copy application source, secrets, or private player-account screenshots into this repository.

## Preview and test locally

Run `python3 -m http.server 8000` here and open <http://localhost:8000>. The test script is `node smoke.mjs` (requires Node 22+ and Chromium; set CHROMIUM_BIN if needed). It checks the rendered page, local assets, internal anchors and target links, and horizontal overflow at phone, tablet and desktop widths. Verify links live when publishing.

## Publish from GitHub

1. The public website repo is `bartendly/goaldiator-site`. Only the landing page and its public assets belong here. Keep the private game repository separate.
2. GitHub Pages uses **Deploy from a branch → main → / (root)**. After a merge, check the Pages deployment and verify [the live site](https://bartendly.github.io/goaldiator-site/) on a phone. No Cloudflare or new Northflank service is required.
   If an integration commit does not trigger a Pages run, [GitHub recommends a push from a repository admin with a verified email](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site#troubleshooting-publishing-from-a-branch).
3. When you control goaldiator.com, [verify the domain at the GitHub repository owner level](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages) with the GitHub-provided TXT record. Keep the TXT record. Add goaldiator.com under the site's **Settings → Pages → Custom domain**. Do not add a CNAME file manually before verification.
4. In the registrar's DNS, point only the root (@) to the current [GitHub Pages endpoints](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site). GitHub currently documents four A records: 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153. Optional www is a CNAME to the publishing owner's GitHub Pages host (e.g. bartendly.github.io, not the repository path). Preserve unrelated DNS records. Enable **Enforce HTTPS** after GitHub confirms the certificate.
5. Separately, verify the registered domain with [Northflank](https://northflank.com/docs/v1/application/getting-started/add-a-and-verify-domain), add `app.goaldiator.com`, copy the exact DNS records Northflank shows, and link that subdomain to the existing public service port. Keep the old URL and test HTTPS, Google/Apple auth callbacks, cookies and an existing league from the new host before switching the web buttons. No custom host or app settings were changed in building this site. The preview links to the current working web origin, and privacy remains at the destination published by Apple.
6. Only after an independently verified public Play listing, add the Google Play CTA. The existing iPhone App Store listing is used as-is; this site does not place ads or submit store updates.

## Artwork

- The icon and three app screenshots are public preview assets from [Goaldiator's Apple listing](https://apps.apple.com/app/goaldiator/id6846737903). They show app screens, not live standings. Do not add separately sourced league logos or footballer illustrations to the marketing art.
- The landing page uses the native app’s light interface as its design reference. Apple’s official French download badge is served unmodified from the Apple Media Services asset.
- Self-hosted Barlow Condensed under its SIL Open Font License (see assets/OFL-Barlow.txt).

The home illustration is the existing Goaldiator app banner, reused without edits at the project owner’s direction. The mobile gallery shows the three unaltered App Store screenshots without overlap. The official French Apple download badge is unmodified. Keep any future standalone likeness or club-mark artwork out of the landing page unless cleared for promotional use.

Goaldiator.com

## Homepage editorial and cache checks

- The play guide uses two existing Goaldiator app illustrations: `frontend/public/editorial/mercato-goat-bargains.webp` and `frontend/public/editorial/jerseys/badfaith.webp` in the game repository. The mercato art is resized and compressed without cropping; the transparent jersey is copied unmodified. Keep these as original mascot artwork; do not infer endorsement or expand use to unrelated artwork. The matchday vignette is fictional.
- The homepage now links to `site-v2.css`. Keep the old stylesheet available for older cached HTML, and version the filename when layout and markup change together.
- The smoke test checks the light body, all illustrations and screenshots, the how-to and matchday copy, scrollable mobile screens, and the download links. For post-deploy verification, run `GOALDIATOR_URL=https://bartendly.github.io/goaldiator-site/ node smoke.mjs`.
  

## Search discovery before and after the domain switch

- The live French page and English page are both fully rendered static HTML. Each names its own canonical URL, links to its other language, and declares reciprocal language alternates. The French home is the default. The sitemap lists both language pages. Game metadata describes actual platforms and price; it does not claim ratings, endorsements, Android availability, or a rich result.
- Add a **URL-prefix** property for `https://bartendly.github.io/goaldiator-site/` in [Google Search Console](https://search.google.com/search-console/). Verify with the exact HTML verification tag or file that Google issues for the account. Then submit `https://bartendly.github.io/goaldiator-site/sitemap.xml` and inspect both URLs. Indexing and placement remain Google's decisions. [Google indexing guide](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl).
- Before the custom domain, robots rules are scoped to `https://bartendly.github.io/robots.txt`, not the project subfolder. At setup time that root returned 404 (no policy file); the public project pages were reachable without login. The project’s own `robots.txt` is ready to act at the site root once connected to a custom domain and explicitly allows `OAI-SearchBot`. Keep it reachable and check actual responses. [OpenAI search crawler](https://developers.openai.com/api/docs/bots). No guaranteed ChatGPT recommendation or training opt-in is implied.
- **After the purchased domain is verified, connected and serving the same pages over HTTPS:** in `index.html`, `en/index.html`, `sitemap.xml`, and `robots.txt`, change `https://bartendly.github.io/goaldiator-site/` to `https://goaldiator.com/`. Keep navigation and media paths relative. Check that the old site redirects each language path to the matching new URL before treating it as permanent. Verify the new domain in Search Console, submit its sitemap, inspect both URLs, and update the App Store marketing URL. The game and its privacy route are not part of this cutover.
- Run `python3 verify-search.py` for source checks, then `python3 verify-search.py https://bartendly.github.io/goaldiator-site/` against the published pages. Run the existing browser smoke test on both languages. These checks cover eligibility and content, not whether a crawler has indexed or ranked the site.
