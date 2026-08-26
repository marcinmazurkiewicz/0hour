# ZeroHourClock has no backend (ADR-002): this is a static, client-only
# React/Vite bundle. There is no application server stage — the "runner"
# stage below is Caddy, serving the pre-built static files with automatic
# HTTPS. This is a development-ready draft; docker-compose.prod.yml
# (added in the Build phase) will finalize production concerns.

# ============================================
# Stage 1: Dependencies
# ============================================
FROM node:22-alpine AS deps
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

# ============================================
# Stage 2: Builder
# ============================================
FROM deps AS builder
WORKDIR /app

COPY . .
RUN npm run build

# ============================================
# Stage 3: Runner (production — static files via Caddy)
# ============================================
# This Caddy only serves the static build on plain HTTP :80 inside the
# container. It does not own a domain or TLS — the VPS's host-level Caddy
# (already fronting several other domains) reverse_proxy's to this
# container's published port and handles Let's Encrypt itself. See
# ADR-007 (supersedes ADR-004) and DEPLOYMENT.md.
FROM caddy:2-alpine AS runner

# The official image runs Caddy as root (it needs to bind port 80). Grant
# the binary CAP_NET_BIND_SERVICE instead, so it can still bind that port
# while running as an unprivileged user.
RUN apk add --no-cache libcap \
  && setcap 'cap_net_bind_service=+ep' /usr/bin/caddy \
  && addgroup -S caddy && adduser -S -G caddy caddy \
  && mkdir -p /data /config \
  && chown -R caddy:caddy /data /config

COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=builder --chown=caddy:caddy /app/dist /srv

USER caddy

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --no-check-certificate --spider http://localhost:80/ || exit 1
