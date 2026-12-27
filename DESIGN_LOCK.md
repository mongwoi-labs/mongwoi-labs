# Mongwoi Labs Design Lock

Preserve the approved layout, typography, colors, responsive behavior, navigation, artwork, animation and functionality. No redesign, product launch link or baseline refresh without explicit founder approval. Work on a development branch and submit a pull request. Never bypass a deployment check.

## What is protected

- Use **Why we build** and `/why-we-build/` for our purpose, mission and examples. Keep old bookmarks readable and outside the sitemap. Describe the people we build for, the problems they face and the products we are making.
- Only **TOHKHHUI Learning Hub** can open from the brand site. Its free academy links go to `https://mongwoi-labs.github.io/Tohkkhui-Learning-Hub/` and the verified sections `#paths`, `#library` and `#study-studio`. Keep the other nine products in local **Coming soon** dialogs, including on old bookmarks. Never link product source files or repositories.
- The custom Pages workflow validates the source, tests, generated files, artwork, fonts, domain, publisher configuration and workflow against `design-lock.json`. New tracked files also require review, except for the documentation excluded in `tools/check-design-lock.py`.
- The root HTML, assets and metadata are a static copy of the approved production export. The branch publisher must use this copy if enabled. Keep `_config.yml` and the root `index.html` in place. Do not hand-edit generated files.
- The custom workflow checks the exact output before deployment. The separate branch publisher cannot enforce that workflow. Prefer GitHub Actions as the sole Pages source and require the `validate` check on pull requests to main in repository settings.

## Review and release

1. Review the intended source changes. Check the diff against the current release. Confirm founder approval before changing the baseline.
2. Run `npm run build`. Inspect the production export and use `node tools/snapshot.mjs --write` only to refresh an approved release. Review every changed file. Stage the intended files and update only affected manifest entries using `git hash-object -- path`.
3. Run `python3 tools/check-design-lock.py`. Check both paths with `SITE_BASE=/mongwoi-labs npm run build && SITE_BASE=/mongwoi-labs npm test`, then `npm run build && npm test`. Run `python3 tests/browser.py` with Playwright Chromium installed. Review the responsive screenshots, network destinations, product notices and search metadata.
4. Merge only after validation succeeds. Confirm the revision in `/release.txt` matches main, then check the actual pages, stylesheet, scripts and notices on mongwoilabs.me.

## Recovery

Keep prior stable commits. For unexpected changes, restore the last verified release with the free academy as the only available product on a recovery branch, validate it and merge by pull request. Restoring a release from before the December 27 preview change would reintroduce product links. If a second publisher appears, check the Pages source and compare both exports before editing the design.
