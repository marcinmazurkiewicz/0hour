# Architecture Pattern

## Selected Pattern: Static Client-Only Single-Page Application

## Rationale
Based on:
- Deployment: VPS (Docker), infrastructure already owned.
- Scale: ~100 users, no growth pressure.
- Team: Solo dev, no deadline.
- Constitution: no accounts, no login, no history, no data collection/export.

None of the standard patterns (Monolith / Modular Monolith / Microservices / Serverless) fit cleanly, because this application has **no server-side logic or persistence at all**. Every requirement in the PRD (sunrise calculation, geolocation, live clock) is pure client-side computation over inputs already available in the browser (system clock, coordinates). Introducing a backend would add operational surface (a service to deploy, monitor, and keep alive) with no corresponding requirement to justify it — violating the "no premature complexity" spirit of the project's constraints (solo dev, free tooling, small scale).

The application is therefore a **static bundle of HTML/CSS/JS**, built once and served as static files. There is no runtime server-side code, no API calls, and no database.

## Structure

```
┌─────────────────────────────────────────────┐
│                Browser (client)               │
│                                               │
│  React app (TypeScript, built by Vite)        │
│  ├── Geolocation API  ─────┐                  │
│  ├── Manual coordinate form │                  │
│  ├── suncalc (sunrise calc) │──> Zero Hour     │
│  └── setInterval clock loop ┘    Time display  │
│                                               │
└───────────────────┬───────────────────────────┘
                     │ HTTPS (static assets only)
                     ▼
┌─────────────────────────────────────────────┐
│  Host-level Caddy on VPS                      │
│  Owns the domain, automatic HTTPS via         │
│  Let's Encrypt, fronts several domains        │
└───────────────────┬───────────────────────────┘
                     │ reverse_proxy, loopback only
                     ▼
┌─────────────────────────────────────────────┐
│  Docker container on VPS                      │
│  Caddy — serves the pre-built static bundle   │
│  over plain HTTP                              │
└─────────────────────────────────────────────┘
```

(ADR-007, supersedes ADR-004.)

## Key Decisions
- No backend service, no database, no ORM (see ADR-002).
- No authentication (see ADR-003).
- Build-time only Node.js/Vite toolchain — nothing runs server-side at request time beyond serving static files.
- The existing Spring Boot/Java skeleton in the repository root is superseded for this project's purpose; it will be removed as part of Scaffold, not carried forward.

## Future Considerations
- If future scope (post-MVP, e.g. accounts, saved locations, history) introduces server-side state, revisit this decision — at that point a lightweight backend (e.g. a small Node/Express or Java service) could be added without disrupting the static frontend.
- Polar day/night full support (currently a graceful-error non-goal) does not require a backend — it stays client-side.
