# Tech Stack

## Core

| Layer | Technology | Rationale |
|-------|------------|-----------|
| Language | TypeScript 5.x | Type safety for the sunrise/time-conversion math and Location/ZeroHourTimeResult value objects; catches unit/edge-case mistakes at compile time. |
| Framework | React 19 | Confirmed by project owner (explicitly wanted to practice a frontend framework). Hooks (`useState`/`useEffect`) map naturally onto the live-updating clock and geolocation/manual-entry state machine. |
| Build tool | Vite 6.x | Fast dev server, minimal config, produces a small static production bundle — fits mobile-first load-time requirement (FR-4). |
| Sunrise calculation | `suncalc` (npm, MIT license) | Well-established, free, dependency-light implementation of the NOAA solar position algorithm; satisfies the non-negotiable sunrise accuracy requirement without writing custom astronomical math from scratch. |
| Database | None | No accounts, no history, no data to persist (Constitution: Non-Goals). See ADR-002. |
| ORM | None | No database. |

## Infrastructure

| Component | Technology | Rationale |
|-----------|------------|-----------|
| Container | Docker (multi-stage: Node build → static serve) | Portability, consistency with existing VPS/Docker setup. |
| Reverse Proxy / HTTPS | Caddy | Automatic HTTPS via Let's Encrypt with near-zero configuration — matches the explicit requirement "easiest Let's Encrypt HTTPS setup" better than Nginx (needs certbot) or Traefik (needs more Docker-label config). See ADR-004. |
| CI/CD | GitHub Actions | Free tier, standard integration for lint + test (+ later build/deploy) pipelines. |

## Development

| Tool | Purpose |
|------|---------|
| ESLint | Linting (TypeScript + React rules) |
| Prettier | Formatting |
| Vitest + React Testing Library | Unit/component testing |
| Playwright | E2E testing (mobile viewport emulation for FR-4) |
| Husky + lint-staged | Pre-commit lint/format hooks |

## Versions

Pinned during Scaffold (bootstrapped and verified 2026-08-22 — actual installed versions, newer than originally estimated since the npm ecosystem had moved on):

```json
{
  "node": "22.x LTS",
  "typescript": "6.0.x",
  "react": "19.2.x",
  "vite": "8.2.x",
  "suncalc": "1.9.x",
  "vitest": "4.1.x",
  "@testing-library/react": "16.1.x",
  "playwright": "1.x (added in Sprint 3, TASK-013)",
  "eslint": "10.8.x",
  "prettier": "3.4.x"
}
```

## Authentication

- Strategy: None — no login, no accounts (Constitution Non-Negotiable).
- Library: n/a
- Storage: n/a. The only client-side state kept across a page reload (if any) is transient UI preference (e.g. last manually entered coordinates), stored in `sessionStorage` (cleared when the tab closes) — never sent anywhere, never persisted long-term, consistent with the "no data collection" non-goal.

## Monitoring (Optional)

- Logging: Browser console only (development); no server-side logs (no server).
- Error tracking: None — adding a third-party error tracker (e.g. Sentry) would mean sending client data to an external service, which conflicts with the "no user data collection" non-goal. Skipped for MVP.
- Analytics: None for MVP. "Number of visits" (a stated success metric) will be read from Caddy's own access logs on the VPS (server-side, aggregate, no per-user tracking, no third-party service) rather than a client-side analytics script.
