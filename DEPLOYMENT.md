# Deployment Guide

ZeroHourClock is a single Docker service: [Caddy](https://caddyserver.com/) serving the static production build on a loopback-only port. There is no database and nothing else to run (see [ADR-002](.prodready/design/architecture/adr/ADR-002-no-backend-no-database.md)).

The container does **not** own the domain or TLS. This VPS already runs its own host-level Caddy instance in front of several domains — that host Caddy terminates HTTPS (automatic Let's Encrypt) and `reverse_proxy`s the app's domain to this container's published port (see [ADR-007](.prodready/design/architecture/adr/ADR-007-host-level-reverse-proxy.md), which supersedes [ADR-004](.prodready/design/architecture/adr/ADR-004-reverse-proxy-https.md)).

## Prerequisites

- A VPS with Docker & Docker Compose installed, and a host-level Caddy instance already running (managing the other domains on this box)
- A domain name pointed (A/AAAA record) at the VPS's public IP — required for the host Caddy to issue a Let's Encrypt certificate
- Ports 80 and 443 owned by the host Caddy instance (not by this app's container)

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

Optionally set the loopback port the container publishes to (defaults to `8080` if left unset — pick a free port that doesn't collide with another service already on the box):

```bash
APP_PORT=8080
```

## Step 3: Deploy the app container

```bash
docker compose -f docker-compose.prod.yml up -d --build
```

This builds and starts the static-file-serving container, published only to `127.0.0.1:${APP_PORT}` — not reachable from the internet directly.

Check status:

```bash
docker compose -f docker-compose.prod.yml ps
docker compose -f docker-compose.prod.yml logs -f
```

Sanity-check locally on the server:

```bash
curl -I http://127.0.0.1:8080/
```

## Step 4: Wire the domain into the host-level Caddy

Add a site block for the app's domain to the host Caddy's config (e.g. `/etc/caddy/Caddyfile`, or a file under whatever `import`-ed sites directory this server already uses), pointing `reverse_proxy` at the same loopback port from Step 2:

```caddyfile
your-domain.example.com {
	reverse_proxy 127.0.0.1:8080
}
```

Reload the host Caddy so it picks up the new site (adjust to however Caddy is run on this box — systemd unit shown):

```bash
sudo caddy validate --config /etc/caddy/Caddyfile
sudo systemctl reload caddy
```

Host Caddy automatically requests and installs a Let's Encrypt certificate for the domain on first request — no manual certbot step, and no certificate material lives in this app's container.

Verify:

```bash
curl -I https://your-domain.example.com/
```

## Updating a deployment

```bash
git pull
docker compose -f docker-compose.prod.yml up -d --build
```

No database, no migrations to run. The host Caddy config is untouched by an app update — only re-edit it if the domain or `APP_PORT` changes.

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
- **"Number of visits"** (a Define-phase success metric): read from the host-level Caddy's own access logs on the VPS (aggregate, server-side, no third-party analytics script, no per-user tracking) — since that Caddy instance, not the app container, is what actually terminates requests from the internet.

## Security notes

- The Caddy process runs as a non-root user inside the container (`CAP_NET_BIND_SERVICE` is granted to the binary instead of running as root — see the Dockerfile).
- The container publishes only to `127.0.0.1`, never to `0.0.0.0` — it is unreachable from the internet except through the host Caddy's `reverse_proxy`.
- No secrets exist in this deployment: `APP_PORT` is a port number, not a secret. TLS certificates are managed entirely by the host-level Caddy, outside this repo.
- `.env` still shouldn't be committed (it's gitignored) — it's not sensitive here, but keeping the habit costs nothing.
