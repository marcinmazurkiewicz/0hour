# Implementation Plan

## Overview

Project: ZeroHourClock
Pattern: Static Client-Only Single-Page Application (no backend, no database — ADR-002)
Stack: React 19 + TypeScript, Vite, `suncalc` for sunrise math, Vitest/Playwright for testing, Caddy for HTTPS serving

This plan intentionally omits the generic "database setup" / "authentication setup" foundation tasks found in typical ProdReady plans — per ADR-002 and ADR-003, this project has neither a database nor authentication. Docker/CI/Makefile infrastructure is out of scope for this plan; it belongs to the dedicated `/prodready.scaffold` phase that follows.

## Phases

### Sprint 1: Foundation
**Goal**: Project skeleton and the pure calculation core (the part accuracy depends on)
- Vite + React + TypeScript project scaffolding, replacing the generic Spring Boot skeleton
- Design tokens wired up as base CSS
- Sunrise calculation utility (wraps `suncalc`, handles the no-sunrise/polar case)
- Zero Hour Time conversion utility (the actual math behind US-001)

### Sprint 2: Core Features
**Goal**: The interactive app — location acquisition, live clock, full screen composition
- Geolocation hook (auto-detect, permission states)
- Live ClockDisplay (system time + Zero Hour Time, ticking every second)
- Manual LocationForm (validated fallback)
- Location state orchestration (auto → denied/manual → active, switchable)
- No-sunrise (polar day/night) graceful message
- Full screen wiring per `design/ui/components.md` screen states

### Sprint 3: Polish & Validation
**Goal**: Prove the non-negotiables — accuracy and mobile-first — and close the loop with E2E
- Mobile-first responsive/touch-target polish
- Sunrise accuracy test suite against reference values (the project's core non-negotiable)
- End-to-end tests mapped to the four `.feature` files from Define
- Loading-state and accessibility polish

## Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Browser Geolocation API requires HTTPS and can be denied by the user | High (blocks the primary flow) | Manual coordinate entry is a first-class, always-accessible fallback (US-004, TASK-007/TASK-008), not an afterthought |
| Sunrise calculation deviates from real-world accuracy at certain latitudes/seasons | High (violates the project's #1 non-negotiable) | Dedicated accuracy test suite (TASK-012) validating `suncalc` output against known reference sunrise times across latitudes and seasons |
| `setInterval`-based clock drifts over long sessions | Medium (violates US-002 "no drift" AC) | Recompute elapsed time from `Date.now()` on every tick rather than accumulating fixed-interval increments (implementation detail called out in TASK-006) |
| Solo dev, easy to scope-creep back toward the discarded Spring Boot backend | Low | MVP scope and ADR-002 are already fixed and documented; any deviation requires revisiting the Design gate |

## Dependencies

External dependencies:
- [ ] `suncalc` npm package (MIT license, free, no account) — sunrise calculation
- [ ] VPS + domain (already owned per `constraints.md`) — no new dependency
- [ ] Browser Geolocation API (native, no account/API key needed)
