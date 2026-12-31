# Mongwoi Labs releases

The website can evolve without a visual baseline approval or per-file hash manifest. Review changes in a pull request. Keep these independent release requirements in place.

- Keep the custom domain `mongwoilabs.me`, release marker, secure headers and local asset integrity checks.
- TOHKHHUI Learning Hub and AGORA 2.1 may launch. Keep the Hub home URL and three verified section links. The AGORA product page may link to the workspace, the checked Android APK, three desktop builds and their checksum file. All nine other products use local **Coming soon** dialogs, including visits through old bookmarks. Keep project repositories unlinked.
- Maintain the Why we build route, its unindexed legacy alias, privacy information and verified professional contact.
- Edit site sources and original assets. Regenerate the branch fallback with the snapshot tool. The export comparison checks that both publishing paths serve the same build.

## Release checks

1. Build with `npm run build`, inspect the rendered site and run `node tools/snapshot.mjs --write`. Review the diff including all generated files.
2. Run `python3 tools/check-release.py`, then `SITE_BASE=/mongwoi-labs npm run build && SITE_BASE=/mongwoi-labs npm test`.
3. Run `npm run build && npm test` and `python3 tests/browser.py` with Playwright Chromium. Inspect both themes, keyboard behavior and responsive screenshots.
4. Merge through a pull request after validation. Confirm the Pages deployment and compare `https://mongwoilabs.me/release.txt` with the merged commit. Test the actual site, assets, links and product dialogs.

## Recovery

Create a recovery branch from main and restore the application and generated export from the last verified release. Preserve the release checks. Rebuild, test and merge the recovery through a pull request. Verify the new deployment marker and the nine product dialogs.
