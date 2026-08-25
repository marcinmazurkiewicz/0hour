# ADR-005: Third-Party Map Tiles for the Location Picker

## Status
Accepted

## Date
2026-08-23

## Context
The manual location-entry flow (US-004, `LocationForm`) only accepts typed
latitude/longitude. Users asked for a faster way to pick a location: tapping
a point on a map. Google Maps was explicitly ruled out (paid API). Every
free alternative that renders an actual map still requires fetching map
tiles from *some* host at runtime — there is no way to draw a real map
without a network request to a tile provider, whether that's a commercial
CDN needing an API key or a free community-run one.

This is a first for the app: since launch (ADR-002 — static, client-only,
"nothing sent to a server") the app has made zero outbound network requests
beyond same-origin static assets. Adding a map picker means accepting one
narrowly-scoped exception to that, purely client-side (no server component
is added — ADR-002 still holds), in exchange for a materially better
location-entry UX.

## Decision
We will fetch vector map tiles from **OpenFreeMap** (`tiles.openfreemap.org`)
via **MapLibre GL JS**, rendered by a new `LocationMap` component
(`src/components/LocationMap.tsx`, backed by `src/hooks/useLocationMap.ts`)
shown alongside `LocationForm` whenever manual entry is needed. A map click
fills the same, already-validated lat/lon fields — it's a faster way to
fill the existing form, not a new location-detection source
(`Location.source` stays `'manual'`).

OpenFreeMap was chosen over the alternatives evaluated earlier because it's
free with no API key and no published rate limit, funded specifically to
support exactly this "no backend, embed us directly in your static site"
use case — unlike commercial providers (MapTiler, Stadia Maps), which
require a key and a paid plan past a free quota, or `tile.openstreetmap.org`,
whose Tile Usage Policy is fair-use/best-effort rather than a guaranteed
service. OpenFreeMap serves vector tiles, which is why MapLibre GL JS (not
Leaflet, which expects raster `{z}/{x}/{y}.png` tiles) is the rendering
library.

The Caddyfile's CSP is extended narrowly — `connect-src` for the tile/style
fetches, `img-src` for MapLibre's `data:`-URI default marker icon, and
`worker-src` for the Web Worker it spins up internally — rather than
relaxing `default-src`. The map bundle (`maplibre-gl`, ~250 KB gzipped) is
lazy-loaded (`React.lazy`) so it's only fetched when the manual-entry flow
is actually reached; the geolocation-granted happy path is unaffected.

## Consequences

### Positive
- Faster, more intuitive location entry than typing coordinates, at no
  monetary cost and no API key to provision or rotate.
- The exception to "no outbound requests" is scoped to exactly one host
  and only reached when a user is already in the manual-entry flow.
- The existing manual-entry form remains the fallback and the single
  source of truth for validation — the map degrades gracefully to "tiles
  don't load" without breaking location entry if OpenFreeMap is ever down.

### Negative
- The app's "your data never leaves your device" story (ADR-002/ADR-003)
  now has one caveat: while picking a location on the map, the *viewport*
  (the visible map area — not GPS coordinates or the final selection) is
  implicitly disclosed to OpenFreeMap's servers via tile requests, the same
  way any embedded map works. No location the user hasn't chosen to view is
  sent, and nothing is sent unless the map is actually opened.
- A third party's availability now affects one feature. Accepted because
  the fallback (the text form) has zero dependency on it.
- `maplibre-gl` is a meaningfully sized dependency (~250 KB gzipped);
  mitigated by lazy-loading it out of the critical path.

### Risks
- OpenFreeMap is a newer (2024), community/donation-funded project rather
  than a company with an SLA. If it becomes unreliable or shuts down, the
  fix is a style-URL swap to another MapLibre-compatible vector source (or
  Leaflet + raster tiles) behind the same `LocationMap`/`useLocationMap`
  boundary — no changes needed to `LocationForm`, `App.tsx`, or their
  tests.

## Alternatives Considered
1. **Leaflet + `tile.openstreetmap.org` raster tiles**: Rejected as the
   primary choice — smaller dependency and no WebGL requirement, but
   subject to OSM's fair-use tile policy (no guarantee against throttling
   under real traffic) rather than a service designed for this exact use
   case. Kept as the documented fallback if OpenFreeMap ever needs
   replacing.
2. **MapTiler / Stadia Maps free tiers**: Rejected — both require
   provisioning and shipping a public API key, and both convert to a paid
   plan past a metered free quota, which OpenFreeMap's model avoids.
3. **No map, coordinates only**: Rejected — doesn't address the user's
   request; typing lat/lon remains the existing, still-supported fallback
   for anyone who prefers it or is on assistive technology.
