# ADR-001: Framework Selection

## Status
Accepted

## Date
2026-08-22

## Context
ZeroHourClock is a small, single-screen, purely client-side application (live clock, geolocation, a fallback form). The project owner has no hard technology preference from Define, delegated the choice, and explicitly stated a secondary goal of practicing a modern frontend stack. A build tool + UI library pairing is needed that keeps the bundle small (mobile-first, fast load on mobile networks — FR-4) while making the live-updating, stateful UI (auto-detect → fallback form → live clock) easy to reason about.

## Decision
We will use **React 19 + TypeScript, bundled with Vite**, because:
- The project owner explicitly requested React after an initial recommendation of Svelte.
- React's hook model (`useState`, `useEffect`) maps directly onto the app's actual state machine: geolocation pending → granted/denied → coordinates known → per-second clock tick.
- Vite gives a minimal, fast, static production build with no server runtime — a natural fit for the no-backend architecture (ADR-002).
- TypeScript adds compile-time safety around the Location/ZeroHourTimeResult value objects and the sunrise-math edge cases (US-005, US-006).

## Consequences

### Positive
- Large ecosystem and documentation — easy to find guidance while the owner is learning/practicing.
- Small, well-optimized static bundle via Vite's production build.
- Component model scales cleanly if the app grows post-MVP (e.g. saved locations UI).

### Negative
- React's runtime is heavier than a compiler-based framework like Svelte would have been; for this single-screen app the difference is negligible in practice but is a conscious trade-off against the initial recommendation.
- Introduces a Node.js/npm toolchain dependency for builds (mitigated: build-time only, not part of the running production system).

### Risks
- None significant given the app's small scope — mitigated by keeping the component tree flat and dependencies minimal.

## Alternatives Considered
1. **Svelte 5**: Initially recommended for its smaller runtime and strong fit for small reactive UIs. Rejected — project owner does not like Svelte and prefers to practice React.
2. **Vanilla TypeScript (no framework)**: Would minimize bundle size further. Rejected — the owner's secondary goal is to practice a framework, and React's state model is a better fit for the fallback-form/geolocation state machine than hand-rolled DOM updates.
