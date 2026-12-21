# Goaldiator · public landing page

This standalone French-language project showcase for the Goaldiator fantasy football app contains only static public assets. No analytics, account code, cookies set by this site, backend, dependencies, or running service. Do not copy application source, secrets, or private player-account screenshots into this repository.

## Preview and test locally

Run `python3 -m http.server 8000` here and open <http://localhost:8000>. The test script is `node smoke.mjs` (requires Node 22+ and Chromium; set CHROMIUM_BIN if needed). It checks the rendered page, local assets, internal anchors and target links, and horizontal overflow at phone, tablet and desktop widths. Verify links live when publishing.

## Publish from GitHub

1. Create a separate GitHub repository such as `bartendly/goaldiator-site`. Public visibility allows Pages on GitHub Free; only the landing page and its public assets belong here. Do not change visibility of the private game repository. Import the contents of this folder and push to `main`.
2. Open **Settings → Pages**, choose **Deploy from a branch → main → / (root)**, save, and verify the resulting github.io URL on a phone. Keep a working Pages URL before touching DNS. No Cloudflare or new Northflank service is required.
3. When you control goaldiator.com, [verify the domain at the GitHub repository owner level](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages) with the GitHub-provided TXT record. Keep the TXT record. Add goaldiator.com under the site's **Settings → Pages → Custom domain**. Do not add a CNAME file manually before verification.
4. In the registrar's DNS, point only the root (@) to the current [GitHub Pages endpoints](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site). GitHub currently documents four A records: 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153. Optional www is a CNAME to the publishing owner's GitHub Pages host (e.g. bartendly.github.io, not the repository path). Preserve unrelated DNS records. Enable **Enforce HTTPS** after GitHub confirms the certificate.
5. Separately, verify the registered domain with [Northflank](https://northflank.com/docs/v1/application/getting-started/add-a-and-verify-domain), add `app.goaldiator.com`, copy the exact DNS records Northflank shows, and link that subdomain to the existing public service port. Keep the old URL and test HTTPS, Google/Apple auth callbacks, cookies and an existing league from the new host before switching the web buttons. No custom host or app settings were changed in building this site. The preview links to the current working web origin, and privacy remains at the destination published by Apple.
6. Only after an independently verified public Play listing, add the Google Play CTA. The existing iPhone App Store listing is used as-is; this site does not place ads or submit store updates.

## Artwork

- The icon and three app screenshots are public preview assets from [Goaldiator's Apple listing](https://apps.apple.com/app/goaldiator/id6846737903). They show app screens, not live standings. Do not add separately sourced league logos or footballer illustrations to the marketing art.
- Redesign: light interface inspired by the current native app, with its approved public App Store screenshots. The fictional vector coach has been removed. Apple’s official French download badge is served unmodified from the Apple Media Services asset. No standalone footballer likenesses were republished.
- Self-hosted Barlow Condensed under its SIL Open Font License (see assets/OFL-Barlow.txt).

The home illustration is the existing Goaldiator app banner, reused without edits at the project owner’s direction. The mobile gallery shows the three unaltered App Store screenshots without overlap. The official French Apple download badge is unmodified. Keep any future standalone likeness or club-mark artwork out of the landing page unless cleared for promotional use.
