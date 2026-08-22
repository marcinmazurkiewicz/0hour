# ADR-002: No Backend, No Database

## Status
Accepted

## Date
2026-08-22

## Context
The repository was scaffolded from a generic Spring Boot + JPA + Liquibase + PostgreSQL starter, but Define phase established (Constitution Non-Goals) that ZeroHourClock has no accounts, no login, no history, and must not collect or persist user data. Every functional requirement (US-001 through US-007) is a pure function of inputs already available client-side: the system clock and a pair of coordinates (auto-detected or manually entered). None of it requires server-side state.

## Decision
We will build ZeroHourClock as a **static, client-only application with no backend service and no database**. The sunrise calculation (`suncalc`), the geolocation handling, and the live clock all run entirely in the browser. The generic Spring Boot/JPA/Liquibase/PostgreSQL skeleton currently in the repository will be removed during Scaffold rather than built upon.

## Consequences

### Positive
- Zero server-side operational surface: nothing to patch, monitor, or scale beyond a static file server.
- Eliminates an entire class of risk (SQL injection, auth bypass, data breaches) by construction — there is no data to breach.
- Matches the "no data collection" non-negotiable exactly and by design, not by policy alone.
- Fastest possible page load (no API round-trips for the core feature).
- Zero infrastructure cost beyond the already-owned VPS.

### Negative
- If a future feature genuinely requires server-side state (e.g. shared/saved locations across devices), it will require introducing a backend from scratch at that point.
- The existing Spring Boot skeleton's work (however minimal) is discarded.

### Risks
- None material for MVP scope. Mitigation for the future-state case is already captured in `pattern.md` → "Future Considerations".

## Alternatives Considered
1. **Keep the Spring Boot skeleton as a thin API for sunrise calculation**: Rejected — adds a JVM service, container, and deployment surface for a calculation that is trivially and more efficiently done in the same browser that already has the coordinates and the system clock.
2. **Node/Express minimal backend**: Rejected for the same reason — no requirement needs server-side execution.
