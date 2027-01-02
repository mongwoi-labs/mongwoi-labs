# Mongwoi Labs releases

The website can evolve without a visual baseline approval or per-file hash manifest. Review changes in a pull request. Keep these independent release requirements in place.

- Keep the custom domain `mongwoilabs.me`, release marker, secure headers and local asset integrity checks.
- TOHKHHUI Learning Hub and AGORA may launch. Keep the Hub home URL and three verified section links. The AGORA product page may link to the workspace, its API chat and prompt handbook, the checked Android APK, three desktop builds and their checksum file. All nine other products use local **Coming soon** dialogs, including visits through old bookmarks. Keep project repositories unlinked.
- Maintain the Why we build route, its unindexed legacy alias, privacy information and verified professional contact.
- Edit site sources and original assets. Regenerate the branch fallback with the snapshot tool. The export comparison checks that both publishing paths serve the same build.

## Release checks

1. Build with `npm run build`, inspect the rendered site and run `node tools/snapshot.mjs --write`. Review the diff including all generated files.
2. Run `python3 tools/check-release.py`, then `SITE_BASE=/mongwoi-labs npm run build && SITE_BASE=/mongwoi-labs npm test`.
3. Run `npm run build && npm test` and `python3 tests/browser.py` with Playwright Chromium. Inspect both themes, keyboard behavior and responsive screenshots.
4. Merge through a pull request after validation. Confirm the Pages deployment and compare `https://mongwoilabs.me/release.txt` with the merged commit. Test the actual site, assets, links and product dialogs.

## AGORA downloads

The workspace, API chat and prompt handbook run under `https://mongwoilabs.me/products/agora/workspace/`. Stage the verified web export from the AGORA release under `products/agora/workspace` and review its SHA-256 inventory in `site/workspace.json` together. The build checks every file, including the original PDF. Future desktop and Android download refreshes remain independent of web changes. The public download page is `https://mongwoilabs.me/products/agora/#install`. Only the published stable AGORA release is eligible. Publishing an app or approving a new build still happens in the AGORA project.

- Pages checks GitHub Releases at minute 23 of each hour, on manual runs and on main pushes. An unchanged scheduled check skips the build. Use the **Validate and publish Mongwoi Labs** workflow on main for an immediate refresh.
- The checked-in manifest and signed APK are the branch fallback. Pull requests verify them against their exact published tag. Pages checks this fallback before staging a newer release in its disposable checkout. The workflow has no repository write permission. Production can advance beyond the pinned fallback without changing the site's commit.
- The sync requires a stable `vX.Y.Z` tag, matching GitHub file digests, the four expected platform downloads and their entries in `SHA256SUMS.txt`. It checks the Android signature, application ID and version. The Windows and Mac files stay on GitHub. The website hosts a byte-identical copy of the current Android file.
- A broken release, a changed pinned asset or a rollback fails validation before deployment. Inspect the run and fix the release upstream. Use a new version for changed files. Review copy, platform support and any new filenames or signing identity in a pull request. Automated data updates never import release prose or new destinations.
- To update the fallback in a reviewed branch, use `node tools/sync-agora.mjs X.Y.Z` on Linux with GitHub CLI read access, curl and Android Build Tools. Run the release checks above and include the new APK, manifest and generated pages together. Retain previously checked-in APKs for existing links.

## Recovery

Create a recovery branch from main and restore the application and generated export from the last verified release. Preserve the release checks. Rebuild, test and merge the recovery through a pull request. Verify the new deployment marker and the nine product dialogs.
