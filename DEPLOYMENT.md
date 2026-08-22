# Deployment Guide

ZeroHourClock is a single Docker service: [Caddy](https://caddyserver.com/) serving the static production build, with automatic Let's Encrypt HTTPS (see [ADR-004](.prodready/design/architecture/adr/ADR-004-reverse-proxy-https.md)). There is no database and nothing else to run (see [ADR-002](.prodready/design/architecture/adr/ADR-002-no-backend-no-database.md)).

## Prerequisites

- A VPS with Docker & Docker Compose installed
- A domain name pointed (A/AAAA record) at the VPS's public IP — required for Let's Encrypt to issue a certificate
- Ports 80 and 443 open and reachable from the internet

## Step 1: Prepare the server

```bash
ssh user@your-server

# Install Docker (if not already installed)
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER
```

(Docker Compose v2 ships as the `docker compose` plugin with modern Docker installs — no separate install needed.)

## Step 2: Clone and configure

```bash
git clone <repo-url>
cd ZeroHourClock

cp .env.example .env
nano .env
```

Set the one required, non-secret variable:

```bash
SITE_ADDRESS=zerohourclock.example.com
```

## Step 3: Deploy

```bash
docker compose -f docker-compose.prod.yml up -d --build
```

`docker-compose.prod.yml` fails fast with a clear error if `SITE_ADDRESS` isn't set, rather than starting Caddy in a broken state. On first start, Caddy automatically requests and installs a Let's Encrypt certificate for `SITE_ADDRESS` — no manual certbot step. Certificates persist in the `caddy_data` volume across restarts/redeploys, so they aren't re-requested (and rate-limited) every time.

Check status:

```bash
docker compose -f docker-compose.prod.yml ps
docker compose -f docker-compose.prod.yml logs -f
```

Verify:

```bash
curl -I https://your-domain.com/
```

## Updating a deployment

```bash
git pull
docker compose -f docker-compose.prod.yml up -d --build
```

No database, no migrations to run.

## Rollback

Check out the previous commit and redeploy:

```bash
git checkout <previous-commit-or-tag>
docker compose -f docker-compose.prod.yml up -d --build
```

## Monitoring

There's no database and no server-side error tracking is wired up by design (see [`tech-stack.md`](.prodready/design/architecture/tech-stack.md) → Monitoring — adding a third-party tracker would mean sending client data to an external service, conflicting with the project's "no data collection" non-goal).

- **Health check**: the container has a built-in Docker `HEALTHCHECK`; `docker compose -f docker-compose.prod.yml ps` shows `healthy`/`unhealthy`.
- **Uptime**: point an external uptime monitor (e.g. UptimeRobot, Healthchecks.io) at `https://your-domain.com/`.
- **"Number of visits"** (a Define-phase success metric): read from Caddy's own access logs on the VPS — aggregate, server-side, no third-party analytics script, no per-user tracking.

## Security notes

- The Caddy process runs as a non-root user inside the container (`CAP_NET_BIND_SERVICE` is granted to the binary instead of running as root — see the Dockerfile).
- No secrets exist in this deployment: `SITE_ADDRESS` is a domain name, not a secret.
- `.env` still shouldn't be committed (it's gitignored) — it's not sensitive here, but keeping the habit costs nothing.
