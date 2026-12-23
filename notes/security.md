# Portfolio security controls

Scope: the static Mongwoi Labs portfolio, not independent linked applications, account settings, or the complete Git history.

- The public build has no runtime package dependencies or backend. It validates product destinations, palette and identifier data. Search input is plain text and length-limited.
- A meta Content Security Policy limits resources to the site's own scripts/styles/images/fonts, disables inline scripts/styles, connections, plugins, forms and frames. Referrer disclosure is disabled. JS and CSS have matching SHA-384 integrity attributes.
- The release has an exact expected public-file allowlist. Checks reject unexpected files, symlinks and recognizable credential patterns in text output. Production checks the revision, assets, and representative private-path 404s.
- CI pins action tags to verified upstream full commit SHAs, disables checkout credential persistence and grants only required permissions. Dependabot proposes grouped monthly action updates.
- Ordinary selection, copy events and Ctrl/Cmd+C across public page content, image dragging and browser-delivered capture shortcuts are discouraged. Keyboard navigation and copying user-entered text in editing fields are retained. Browser-delivered content still remains inspectable. No clipboard contents or capture telemetry are collected. A public website cannot prevent system screenshots, camera photos, disabled JavaScript, network inspection or determined copying. Lawful uses and third-party rights remain unaffected.
- GitHub Pages serves static content; meta CSP cannot impose frame-ancestors or arbitrary response headers. Clickjacking policy, Permissions-Policy and custom HTTP headers require hosting infrastructure that supports them. No independent audit, penetration test or absolute security guarantee is claimed.
- Maintain DNSSEC, verified custom domain, enforced HTTPS, registrar lock, passkeys/2FA, offline recovery codes and minimal token scopes.
