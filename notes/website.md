# Mongwoi Labs website

The main profile and portfolio represent an independent initiative. Each linked project keeps its own branding, licence, storage and source visibility. A listing implies no funding, incorporation or independent certification.

## Local checks

Use Node 22 or later. The static site has no package dependencies. Run these commands from the repository root.

```sh
SITE_BASE='' npm run build
SITE_BASE='' npm test
npm run build
npm test
python -m pip install playwright==1.51.0
python -m playwright install chromium
python tests/browser.py
```

The first build checks a root deployment. The second writes the GitHub Pages export for `/mongwoi-labs/` to `dist/`. GitHub Actions runs both checks and a Chromium pass before publishing the export from main. Review the [deployment history](https://github.com/mongwoi-labs/mongwoi-labs/actions/workflows/pages.yml) and compare the deployed [release marker](https://mongwoi-labs.github.io/mongwoi-labs/release.txt) with the commit SHA.

## Maintaining the portfolio

- Edit project facts and public website destinations in `site/products.mjs`. Keep existing IDs stable so links continue to work. Do not add links to product source repositories or copy their source files into this site.
- Edit the academy paths in `site/showcase.mjs`. Check the destination and any fragment identifier on the public app before publishing. Each path also supplies the links on its product page.
- The Horizon identity pairs an AI-generated architectural landscape with original vector illustrations. The images in `assets/previews/` are screenshots of the public products. To refresh a preview, use a clean browser profile without personal data and export the same aspect ratio as the current image.
- The profile banner doubles as the social sharing image. Keep its alternative text in the profile up to date. Font licences live beside the self-hosted fonts in `assets/fonts/`.

After building, run `python tools/profile.py` with Playwright installed to refresh the compact README header and social sharing image.

## Brand and trust maintenance

The approved slogan is “Building technology for a better human future.” The portfolio is an independent initiative with commercial ambitions, not a claim of incorporation. Keep the public rights page aligned with the existing LICENSE; the build copies that file verbatim. Review privacy disclosures whenever browser preferences or URL behavior change. Shared GitHub Pages origins are not a security isolation boundary: sensitive applications need separately assessed origins and backend controls. Do not publish credentials, customer data or proprietary backend logic in the public portfolio. A rights notice is not access control.
