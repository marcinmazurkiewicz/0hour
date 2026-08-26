# ADR-004: Reverse Proxy & HTTPS

## Status
Superseded by [ADR-007](ADR-007-host-level-reverse-proxy.md) — the app's Caddy no longer binds host ports 80/443 or owns TLS directly; the VPS's host-level Caddy (fronting several domains) does that instead, reverse-proxying to the app container. The rationale for choosing Caddy itself (vs. Nginx/Traefik) below still holds.

## Date
2026-08-22

## Context
Constraints (Define phase) require HTTPS. The application (ADR-002) is a static bundle that needs to be served from the project owner's existing VPS via Docker. The owner explicitly asked for whichever reverse-proxy solution makes Let's Encrypt HTTPS setup easiest, with no other preference.

## Decision
We will use **Caddy** as the static file server / reverse proxy in front of the built React app, because it provisions and renews Let's Encrypt certificates automatically with a 2-3 line `Caddyfile` and no separate certbot process, cron job, or ACME client to manage.

## Consequences

### Positive
- Minimal configuration: a domain name pointed at the VPS and a trivial `Caddyfile` are sufficient for automatic HTTPS.
- Automatic certificate renewal, no manual/cron maintenance for a solo dev with no ops team.
- Doubles as the static file server, so no extra component (e.g. separate Nginx + certbot sidecar) is needed.

### Negative
- Smaller ecosystem/plugin base than Nginx; not a concern here since only basic static-file-serving + HTTPS is needed.

### Risks
- None material — Caddy is production-proven for exactly this use case (static sites with automatic HTTPS).

## Alternatives Considered
1. **Nginx + certbot**: Rejected — requires a separate certbot container/cron for renewal and more manual Let's Encrypt configuration; more moving parts for the same outcome.
2. **Traefik**: Rejected — stronger fit for multi-service Docker label-based routing, which this single-service, single-container deployment doesn't need; more configuration than Caddy for the same HTTPS outcome.
