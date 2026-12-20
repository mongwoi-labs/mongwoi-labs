# Mongwoi Labs release record

## 2026-12-20 · Compact project gallery

Tested [9c8b992860f0ca136c52330e1439d79a8e68b784](https://github.com/mongwoi-labs/mongwoi-labs/commit/9c8b992860f0ca136c52330e1439d79a8e68b784) on `feature/diamond-gallery` for release to `main`.

- Reduced the homepage landscape and profile banner height. Replaced the carousel with 11 upright previews on diamond bases. The layout adapts from two columns to six and offers a saved list view with descriptions.
- Retained the README files, external website destinations and five academy paths. Removed source buttons from product detail pages. Repository access is managed separately through GitHub administration.
- Both export paths passed all nine static checks. Chromium passed 19 routes at seven widths including layout density, sizing, list preference, direct navigation and fallback without JavaScript. An automated axe scan of nine representative routes at two widths in both themes found zero violations.

### Live verification

Published [e4e7a9f252c80ff67408bd614c66c1ac1bcf8649](https://github.com/mongwoi-labs/mongwoi-labs/commit/e4e7a9f252c80ff67408bd614c66c1ac1bcf8649) to `main`. The [validation workflow](https://github.com/mongwoi-labs/mongwoi-labs/actions/runs/50573814991) and [branch publication](https://github.com/mongwoi-labs/mongwoi-labs/actions/runs/50573813768) succeeded. During the overlap GitHub briefly served its generated page. The final release marker and all 70 files matched the local build. Verified the gallery, list view, academy and German detail route on the public site at 390 and 1440 pixels. Both README files were byte-identical to the previous release. The public profile served the correct banner and three screenshots.

### Owner maintenance

The release branch includes [tools/private_sources.py](tools/private_sources.py) at `8ce12a928a3c5d093441ef5b7cd188fccffd3c82`. The read-only inventory and ten simulated scenarios passed. Administrative visibility updates require a separate owner session. No repository visibility settings changed in this release.

1. On the owner's computer, use Python 3.10+ and the GitHub CLI authenticated for the owning account. Run `python tools/private_sources.py` from this branch to review the inventory.
2. Check Pages entitlement and review existing licences, forks and profile consequences. GitHub does not allow a fork's visibility to change independently. A private profile repository hides the public profile README. Code sent to a public browser remains accessible.
3. Use `python tools/private_sources.py --apply --only NAME` for one candidate or `python tools/private_sources.py --apply` to review all candidates. The tool asks for confirmation. It skips Pages projects when GitHub Pro cannot be verified, checks public URLs before and after each Pages change and stops on error. Check the final site and future builds separately. It never changes the plan, edits files or automatically republishes a source repository.

## 2026-12-20 · Profile and academy

| Checkpoint | Revision |
| --- | --- |
| Recovered main | `6a6fde1cd34c7b2453ed1e2cb1e85cbcf8ba8857` |
| Tested implementation on `feature/academy-showcase` | [e6f2a5aae1c8940d7b18e603171339040441fa10](https://github.com/mongwoi-labs/mongwoi-labs/commit/e6f2a5aae1c8940d7b18e603171339040441fa10) |
| Publication target | `main` · [Portfolio](https://mongwoi-labs.github.io/mongwoi-labs/) · [Academy](https://mongwoi-labs.github.io/mongwoi-labs/academy/) |

### Completed

- Recovered the latest Horizon redesign and preserved existing destinations, navigation, catalogue views, theme preferences and source visibility.
- Updated the profile README and portfolio with a shared founder banner, architectural artwork, self-hosted fonts and six screenshots of public projects.
- Added a keyboard-accessible project carousel and five shareable academy paths with 15 direct links. Included TOHKHHUI Learning Hub in the catalogue of 11 projects across seven disciplines.
- Kept learner data in the individual applications. This release changes the portfolio and profile only.

### Pre-deployment results

- The Node suite passed 8 of 8 tests for each of the root and GitHub Pages builds. All local README image and note references resolved.
- Chromium passed 19 routes at 320, 390, 600, 768, 1024, 1440 and 1920 pixels. Interaction checks covered navigation, carousel, filtering, theme and list preferences, history and JavaScript-disabled access to academy and project links.
- Automated axe checks reported zero WCAG 2.0/2.1 A and AA violations across nine representative routes, two themes and two widths. This is not a full manual accessibility audit.
- All 11 public product URLs and 15 academy destinations returned HTTP 200. Verified rendered Origin Gateway, Knowledge Map and Origin Frontier in Chromium because those destinations depend on client-side routing.

### Publication verified on 2026-12-20

- Published [64a05a33328fd545855389c7b93b2c42f015c297](https://github.com/mongwoi-labs/mongwoi-labs/commit/64a05a33328fd545855389c7b93b2c42f015c297) by fast-forwarding `main`. The [validation and deployment workflow](https://github.com/mongwoi-labs/mongwoi-labs/actions/runs/50572198487) and the [branch-based Pages job](https://github.com/mongwoi-labs/mongwoi-labs/actions/runs/50572197598) both succeeded.
- The live release marker matched the main SHA. Compared all 65 public files with the local export, including 19 HTML routes. Every file matched byte for byte.
- Tested the deployed carousel, academy selector, German path and product links at 390 and 1440 pixels in Chromium. Both sessions passed with no script errors. Confirmed the [public GitHub profile](https://github.com/mongwoi-labs) includes the revised README and that all four image URLs returned the expected files.
- This final entry is on `feature/academy-showcase` to preserve the verified release SHA on main.

### Remaining maintenance

The repository is still configured for branch-based Pages publication alongside its custom Actions workflow. During this release the branch build briefly served the repository root without the portfolio release marker. The validated workflow then published the correct site. The GitHub integration returned HTTP 403 when updating the Pages source.

A repository administrator can select **GitHub Actions** under [Settings → Pages → Build and deployment → Source](https://github.com/mongwoi-labs/mongwoi-labs/settings/pages). On the next main push, confirm the custom workflow alone publishes and compare [release.txt](https://mongwoi-labs.github.io/mongwoi-labs/release.txt) to the new main SHA. The [website guide](notes/website.md) covers reproduction and maintenance.
