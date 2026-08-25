# Security Audit Report

Generated: 2026-08-22

## Dependency Scan

```
npm audit --json
```

| Severity | Count |
|----------|-------|
| Critical | 0 |
| High | 0 |
| Moderate | 0 |
| Low | 0 |
| **Total** | **0** |

301 total dependencies (5 production, the rest dev/build tooling — Vite, Vitest, Playwright, ESLint). Clean.

## Secrets Detection

```
docker run --rm -v $PWD:/repo zricethezav/gitleaks:latest detect --source=/repo --no-git -v
```

```
7:44PM INF scanned ~270081 bytes (270.08 KB) in 31.3ms
7:44PM INF no leaks found
```

No secrets found. Consistent with the architecture: there are none to leak — no API keys, database credentials, or auth secrets exist anywhere in this project (see [ADR-002](../design/architecture/adr/ADR-002-no-backend-no-database.md), [ADR-003](../design/architecture/adr/ADR-003-no-authentication.md)). `SITE_ADDRESS`, the one environment variable, is a public domain name, not a secret.

## OWASP Top 10 (2021) Checklist

Most categories are **N/A by architecture**, not "checked and happened to pass" — there is no server, no database, and no authentication for most of these classes of vulnerability to apply to (see ADR-002/ADR-003). Marked accordingly rather than claiming false coverage.

| # | Vulnerability | Status | Notes |
|---|---------------|--------|-------|
| A01 | Broken Access Control | N/A | No access control surface exists — no auth, no protected resources; every visitor gets the same public page (ADR-003) |
| A02 | Cryptographic Failures | ✓ Pass | No sensitive data exists to protect at rest or in transit; the page itself is served exclusively over HTTPS via automatic Let's Encrypt (ADR-004) |
| A03 | Injection | ✓ Pass | No server executing queries/commands. User input (latitude/longitude) is parsed with `Number()` and validated against a numeric range (`isValidLatitude`/`isValidLongitude`) before use — never interpolated into HTML, a query, or a shell command. No `eval`, no `dangerouslySetInnerHTML` anywhere in the codebase |
| A04 | Insecure Design | ✓ Pass | The no-backend, no-persistence, no-auth design (ADR-002, ADR-003) eliminates entire classes of risk by construction rather than by policy |
| A05 | Security Misconfiguration | ✓ Pass (fixed during this audit) | Caddy was serving without security headers — added `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` (geolocation scoped to same-origin), a strict `Content-Security-Policy`, and `X-Frame-Options: DENY`. `default-src 'self'` is the baseline; the location-map picker (ADR-005) needed narrow, explicit additions — `connect-src`/`img-src` for OpenFreeMap tile/style/marker-icon fetches, `worker-src` for MapLibre's internal worker — rather than relaxing `default-src`. Verified live via `curl -I` and a headless-browser pass over the built production image with the map interacted with, confirming zero CSP violations in the console |
| A06 | Vulnerable Components | ✓ Pass | `npm audit`: 0 vulnerabilities (see above) |
| A07 | Identification and Authentication Failures | N/A | No authentication system exists (ADR-003) |
| A08 | Software and Data Integrity Failures | ✓ Pass | `package-lock.json` pins exact dependency versions; production build is deterministic (`npm ci && npm run build`) inside a clean Docker stage; no deserialization of untrusted data |
| A09 | Security Logging and Monitoring Failures | ✓ Pass (by design) | No sensitive data exists to fail to log. Caddy's own access logs (server-side, aggregate) are the intended source for the "number of visits" success metric — no third-party analytics, no per-user tracking (see `DEPLOYMENT.md` → Monitoring) |
| A10 | Server-Side Request Forgery (SSRF) | N/A | No server exists to make outbound requests |

## Code Review Checks

- [x] No hardcoded secrets (gitleaks clean; there are none in this architecture anyway)
- [x] No password/credential handling — nothing to hash (no accounts, ADR-003)
- [x] No JWT/session secret — no auth exists
- [x] User input validated (latitude/longitude range-checked both in `LocationForm` and in `getSunrise` itself, defense in depth)
- [x] HTTPS enforced in production (Caddy automatic HTTPS + HTTP→HTTPS redirect, ADR-004)
- [x] Security headers configured (CSP, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, X-Frame-Options)
- [x] Docker container runs as non-root (`CAP_NET_BIND_SERVICE` granted to the binary instead of running as root — see `Dockerfile`)
- [x] Error messages don't leak internal info (client-only app — validation errors are user-facing by design, e.g. "Enter a latitude between -90 and 90...")

## Issues Found

One issue found and fixed during this audit: missing security headers (A05, see above). No other issues found.

## Result

**Status: PASSED**

- Critical: 0
- High: 0
- Medium: 0
- Low: 0
