# Mongwoi Labs website

The main profile and portfolio represent an independent initiative. Each linked project keeps its own branding, licence, storage and source visibility. A listing implies no funding, incorporation or independent certification.

## Local checks

Use Node 22 or later. The static site has no package dependencies. Run these commands from the repository root.

```sh
SITE_BASE=/mongwoi-labs npm run build
SITE_BASE=/mongwoi-labs npm test
npm run build
npm test
python -m pip install playwright==1.51.0
python -m playwright install chromium
python tests/browser.py
```

The first build checks the legacy `/mongwoi-labs/` layout. The second writes the root deployment for `https://mongwoilabs.me/` to `dist/`. GitHub Actions validates both exports, tests the production root in Chromium, then publishes that root export from main. Review the [deployment history](https://github.com/mongwoi-labs/mongwoi-labs/actions/workflows/pages.yml) and compare the deployed [release marker](https://mongwoilabs.me/release.txt) with the commit SHA.

## Maintaining the portfolio

- Edit project facts and public website destinations in `site/products.mjs`. Keep existing IDs stable so links continue to work. Do not add links to product source repositories or copy their source files into this site.
- Edit the academy paths in `site/showcase.mjs`. Check the destination and any fragment identifier on the public app before publishing. Each path also supplies the links on its product page.
- The Horizon identity pairs an AI-generated architectural landscape with original vector illustrations. The images in `assets/previews/` are screenshots of the public products. To refresh a preview, use a clean browser profile without personal data and export the same aspect ratio as the current image.
- The profile banner doubles as the social sharing image. Keep its alternative text in the profile up to date. Font licences live beside the self-hosted fonts in `assets/fonts/`.

After building, run `python tools/profile.py` with Playwright installed to refresh the compact README header and social sharing image.
