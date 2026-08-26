# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

ZeroHourClock converts local time into "Zero Hour Time" — an alternative time convention where 00:00 is sunrise at the user's location, so a "day" length varies with the actual sunrise-to-sunrise interval. It's a fully static, client-only React SPA: no backend, no database, no accounts, nothing sent to a server. This is a deliberate architectural decision, not an omission — see `.prodready/design/architecture/adr/ADR-002-no-backend-no-database.md`.

## Commands

```bash
npm run dev            # Vite dev server (http://localhost:5173)
npm run build           # tsc -b && vite build
npm run typecheck        # tsc -b --noEmit
npm run lint / lint:fix
npm run format / format:check   # Prettier

npm test / npm run test:unit    # Vitest, run once
npm run test:watch              # Vitest watch mode
npm run test:coverage           # Vitest with coverage
npm run test:e2e                # Playwright (starts its own dev server)
```

Run a single Vitest test file with `npx vitest run src/lib/zeroHourTime.test.ts`, or a single Playwright spec with `npx playwright test tests/e2e/sunrise-accuracy.spec.ts`.

Equivalent `make` targets exist (`make dev`, `make test`, `make test-e2e`, `make lint`, etc. — `make help` lists all) and wrap the same npm scripts, generally run inside Docker via `docker compose`. There are intentionally no `db-*` targets.

CI (`.github/workflows/ci.yml`) runs, on every push/PR: lint+typecheck+format-check, unit tests with coverage, a production Docker build (`docker build --target runner`), and Playwright E2E — as four independent-ish jobs (`e2e` and `docker-build` both depend on `lint`+`test`).

## Architecture

**Two-layer split: pure logic in `src/lib/`, React state machines in `src/hooks/`, thin presentational components in `src/components/`.** `docs/api.md` documents the `lib`/`hooks` surface as the closest thing this project has to an API — read it for a one-table overview before diving into `src/`.

Data flow through `App.tsx`:

1. `useGeolocation` — wraps the browser Geolocation API as a state machine (`pending` → `granted` | `denied` | `unsupported`).
2. `useActiveLocation` — orchestrates `useGeolocation` vs. manual entry: auto-detect on load, fall back to the manual form on denial/error, and let the user switch to manual entry even after a location is active. Returns `pending` | `needs-manual` | `active`.
3. `useZeroHourClock(location)` — given an active `Location`, ticks every second (`setInterval`, always recomputed from `new Date()` rather than accumulated, so backgrounding/clock jumps are reflected immediately, not drift-corrected) and derives elapsed Zero Hour Time. Returns `loading` | `no-sunrise` | `active`.
4. `App.tsx` composes these into `LocationGate` (handles geolocation/manual-entry UI) and `ActiveClock` (handles the loading/no-sunrise/ticking-clock UI), each a straight `switch`-like render over the hook's state union.

Core pure functions in `src/lib/`:

- `sunrise.ts` — `getSunrise(lat, lon, date)` wraps `suncalc`; returns `null` for polar day/night (no sunrise that day — US-006).
- `zeroHourTime.ts` — `computeZeroHourTime(now, previousSunrise, nextSunrise)` computes real elapsed wall-clock ms since sunrise (not rescaled to a nominal 24h — that's *why* day length varies) and `formatElapsed(ms)` formats it as `HH:MM:SS` uncapped at 24h.
- `useZeroHourClock`'s internal `getSunriseBracket` decides, from "today's" sunrise vs. `now`, whether the current Zero Hour day runs from yesterday's sunrise to today's or today's to tomorrow's — this is the trickiest bit of logic in the app if you need to touch clock behavior.

State unions are the idiom throughout (`GeolocationState`, `ActiveLocationState`, `ZeroHourClockState`) — each hook returns a tagged union (`status: '...'`) rather than separate loading/error/data fields, and consumers narrow on `status`.

Every `.ts`/`.tsx` file under `src/lib/` and `src/hooks/` has a co-located `*.test.ts(x)` — check it for the intended behavior/edge cases before changing logic.

### Deployment

Single Docker service in production: Caddy serves the static build over plain HTTP on a loopback-only port (`APP_PORT`, optional prod env var, non-secret — see `.env.example`). It does not own the domain or TLS — the VPS's own host-level Caddy (fronting several other domains on the same box) `reverse_proxy`s the app's domain to that port and handles Let's Encrypt itself (`ADR-007-host-level-reverse-proxy.md`, supersedes `ADR-004-reverse-proxy-https.md`). See `DEPLOYMENT.md` for the full runbook, including the host-side Caddy site-block snippet, and `Caddyfile` for the in-container config.

### `.prodready/` and `docs/`

`.prodready/` holds this project's living spec/design docs (PRD, user stories, ADRs, tech stack, test plan, verification reports) from the framework originally used to bootstrap it — README, DEPLOYMENT.md, and docs/api.md all link into it (e.g. ADRs for *why* there's no backend/database/auth). Treat it as reference documentation, not as active tooling to run.
