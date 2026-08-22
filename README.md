# ZeroHourClock

Converts local time into **Zero Hour Time** — an alternative time convention where 00:00 is the moment of sunrise at a given location, so the length of a "day" varies with the actual sunrise-to-sunrise interval.

The app is a fully static, client-only web page: it reads your coordinates (via the browser's Geolocation API, or manual entry), computes sunrise with [`suncalc`](https://github.com/mourner/suncalc), and ticks a live Zero Hour clock alongside your system time — entirely in the browser. There is no backend, no database, no accounts, and nothing is ever sent to a server (see [ADR-002](.prodready/design/architecture/adr/ADR-002-no-backend-no-database.md)).

## Quick Start

### Prerequisites

- Docker & Docker Compose
- Node.js 22+ (for local development outside Docker)

### Development

```bash
git clone <repo-url>
cd ZeroHourClock

make dev          # starts the Vite dev server in a container, http://localhost:5173
# or, without Docker:
npm install
npm run dev
```

### Running Tests

```bash
make test          # unit/component tests (Vitest)
make test-e2e       # end-to-end tests (Playwright, mobile viewport)
make test-coverage  # unit/component tests with coverage report
```

## Environment Variables

None are required for development. Production uses exactly one, non-secret variable:

| Variable | Required | Description |
|----------|----------|-------------|
| `SITE_ADDRESS` | Production only | The domain Caddy requests a Let's Encrypt certificate for (see `.env.example`) |

## Architecture

Static client-only single-page application (React + TypeScript + Vite), served in production by [Caddy](https://caddyserver.com/) for automatic HTTPS. No server-side code, no database. See [`.prodready/design/architecture/pattern.md`](.prodready/design/architecture/pattern.md) for the full rationale and [`.prodready/design/architecture/tech-stack.md`](.prodready/design/architecture/tech-stack.md) for the stack.

## API

There is no API — see [`docs/api.md`](docs/api.md).

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for the production deployment guide.

## License

Not yet specified.
