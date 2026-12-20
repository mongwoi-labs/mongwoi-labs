# Mongwoi Labs release record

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

### Publication checks

At this checkpoint, the remaining steps are to fast-forward main, confirm [Actions](https://github.com/mongwoi-labs/mongwoi-labs/actions/workflows/pages.yml) passes, compare the [release marker](https://mongwoi-labs.github.io/mongwoi-labs/release.txt) to the published commit and check the live HTML and assets. See the [verification log on the release branch](https://github.com/mongwoi-labs/mongwoi-labs/blob/feature/academy-showcase/PROJECT_STATUS.md) for the post-deployment result.

GitHub currently reports both a branch-based Pages source and a custom Pages deployment workflow. Check the final release marker after both runs. The [website guide](notes/website.md) covers reproduction and maintenance.
