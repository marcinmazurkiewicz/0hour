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
# Stage 3: Runner (production draft — static files via Caddy)
# ============================================
FROM caddy:2-alpine AS runner

COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=builder /app/dist /srv

EXPOSE 80 443

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:80/ || exit 1
