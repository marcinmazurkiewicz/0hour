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
FROM caddy:2-alpine AS runner

# The official image runs Caddy as root (it needs to bind ports 80/443).
# Grant the binary CAP_NET_BIND_SERVICE instead, so it can still bind those
# ports while running as an unprivileged user — least-privilege without
# breaking the zero-config Let's Encrypt flow this stack was chosen for
# (ADR-004).
RUN apk add --no-cache libcap \
  && setcap 'cap_net_bind_service=+ep' /usr/bin/caddy \
  && addgroup -S caddy && adduser -S -G caddy caddy \
  && mkdir -p /data /config \
  && chown -R caddy:caddy /data /config

COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=builder --chown=caddy:caddy /app/dist /srv

USER caddy

EXPOSE 80 443

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --no-check-certificate --spider http://localhost:80/ || exit 1
