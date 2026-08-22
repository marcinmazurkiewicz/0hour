# API Reference

ZeroHourClock has **no server-side API**. Every functional requirement — geolocation, sunrise calculation, the live Zero Hour Time clock — runs entirely in the browser. There are no HTTP endpoints to call, no authentication, and nothing is sent to a server.

See [ADR-002](../.prodready/design/architecture/adr/ADR-002-no-backend-no-database.md) for why, and [`.prodready/design/api/openapi.yaml`](../.prodready/design/api/openapi.yaml) for the (intentionally empty) formal contract, which documents this decision and is kept as the place a future API would be specified if server-side state is ever introduced.

## In-browser "API"

If you're integrating with the app's logic directly (e.g. contributing to it), the equivalent of an API surface is the small set of pure functions and hooks in `src/lib/` and `src/hooks/`:

| Function/Hook | Purpose |
|---|---|
| `getSunrise(latitude, longitude, date)` | `src/lib/sunrise.ts` — sunrise `Date`, or `null` if none that day |
| `computeZeroHourTime(now, previousSunrise, nextSunrise)` | `src/lib/zeroHourTime.ts` — elapsed time since sunrise + current day length |
| `useGeolocation()` | `src/hooks/useGeolocation.ts` — browser geolocation state machine |
| `useActiveLocation()` | `src/hooks/useActiveLocation.ts` — geolocation + manual entry orchestration |
| `useZeroHourClock(location)` | `src/hooks/useZeroHourClock.ts` — the ticking clock |

These are documented by their own unit tests (`*.test.ts` next to each file).
