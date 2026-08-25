# Launch Checklist

Project: ZeroHourClock
Date: 2026-08-22
Verified by: ProdReady

## Specification

- [x] All user stories implemented (7/7)
- [x] No API contract to match — no server-side API by design (ADR-002); the empty `openapi.yaml` documents this
- [x] No data model to match — no persistence by design (ADR-002); transient value objects match `entities.md`
- [x] Test coverage > 80% (97.19% statements / 92.42% branches, Vitest)

## Security

- [x] No critical/high/medium/low vulnerabilities in dependencies (`npm audit`: 0)
- [x] No secrets in codebase (gitleaks: clean)
- [x] OWASP Top 10 addressed — most categories N/A by architecture (no server, no auth, no database); applicable ones (injection, misconfiguration, vulnerable components, integrity) pass
- [x] Security headers configured (CSP, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, X-Frame-Options) — added and verified live during this phase; CSP later extended narrowly (connect-src/img-src/worker-src) for the OpenFreeMap location-map picker, see ADR-005 and security-report.md
- [N/A] Authentication — none exists, by design (ADR-003)
- [x] Input validation on the one user input surface that exists (manual latitude/longitude)

## Performance

- [x] Core Web Vitals meet targets — LCP 1.5s, CLS 0, Lighthouse Performance 99/100
- [N/A] API response times — no API exists
- [N/A] Database query optimization — no database exists
- [x] Production bundle well under budget (~67 kB total gzip vs. 200 kB target) for the core app. The OpenFreeMap location-map picker (`maplibre-gl`) is lazy-loaded as a separate ~248 kB gzip chunk, fetched only when the manual-entry flow is reached — not part of the initial/geolocation-granted-path bundle

## Testing

- [x] Unit tests passing (60/60, Vitest)
- [x] E2E/acceptance tests passing (11/11, Playwright, real mobile-viewport browser)
- [x] All acceptance criteria verified (see `spec-compliance.md`, `acceptance-results.md`)

## Infrastructure

- [x] Docker builds successfully (dev target and production `runner` target both verified live)
- [x] `docker-compose.prod.yml` configured — verified both the fail-fast path (missing `SITE_ADDRESS`) and the happy path (real HTTPS response) live
- [x] Health check working (`docker compose ps` reports `healthy`)
- [x] Environment variables documented (`SITE_ADDRESS`, the only one, in `.env.example` and `DEPLOYMENT.md`)
- [x] CI/CD pipeline configured (lint, typecheck, format check, unit tests, production Docker build, E2E — all in `.github/workflows/ci.yml`; `deploy.yml` builds and pushes to GHCR)

## Documentation

- [x] README.md complete (setup, testing, architecture, links)
- [x] DEPLOYMENT.md complete (VPS + Docker Compose walkthrough, verified steps)
- [x] API documentation complete (`docs/api.md` — documents that no API exists, and why)
- [x] `.env.example` has the one variable that exists, with no real secret value

## Pre-Deployment

These are genuinely the operator's (the project owner's) responsibility — nothing here can be verified from inside this repository/sandbox:

- [ ] Domain DNS (A/AAAA record) pointed at the VPS's public IP
- [ ] VPS has ports 80 and 443 reachable from the internet
- [ ] `.env` created on the VPS with `SITE_ADDRESS` set to the real domain (see `DEPLOYMENT.md`)
- [ ] (Optional) External uptime monitor pointed at the production URL

No database credentials, no SSL certificate to manually provision (Caddy/Let's Encrypt handles it automatically once DNS + ports are in place), no backup strategy needed (nothing is stored).

---

## Deployment Command

```bash
# On the production server, after cloning and configuring .env:
docker compose -f docker-compose.prod.yml up -d --build
```

No migrations — there is no database.

---

## Result

🎉 **PRODUCTION READY**

All automated checks passed. Complete the four Pre-Deployment items above (DNS, port access, `.env`, optional monitoring) before deploying.
