# ADR-003: No Authentication

## Status
Accepted

## Date
2026-08-22

## Context
Constitution (Define phase) lists "brak logowania/kont" (no login/accounts) as a non-negotiable, and explicit non-goals rule out user accounts and history. ADR-002 additionally removes any backend that could host an auth system.

## Decision
ZeroHourClock will have **no authentication or authorization of any kind**. The application is fully public and stateless; every visitor gets the same, anonymous experience.

## Consequences

### Positive
- No credentials to store, hash, rotate, or leak — removes an entire security domain.
- No login friction for a small, casual-use community tool (matches the "young mobile users, quick glance" usage pattern).
- Consistent with ADR-002 (no backend to host session/token logic anyway).

### Negative
- No personalization is possible in MVP (e.g. remembering a user's preferred location across devices) — acceptable per Vision's Nice-to-Have list ("accounts" is explicitly deferred).

### Risks
- None — the absence of auth is the correct, minimal-risk choice for a stateless, no-PII application.

## Alternatives Considered
1. **Lightweight session/JWT auth for saved locations**: Rejected — saved locations are explicitly out of MVP scope (Vision → Nice to Have / Future), and it would require reintroducing a backend, contradicting ADR-002.
2. **OAuth via a third-party provider**: Rejected — no feature in MVP scope needs to know who the user is.
