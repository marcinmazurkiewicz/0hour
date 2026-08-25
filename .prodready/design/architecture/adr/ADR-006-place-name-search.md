# ADR-006: Place-Name Search for the Location Picker

## Status
Accepted

## Date
2026-08-23

## Context
ADR-005 added a click-to-pick location map (OpenFreeMap/MapLibre) and
explicitly deferred place-name search, noting it would need "its own CSP
host addition... own ADR consideration." Users asked for exactly that:
having to manually pan/zoom the map to find an unfamiliar city is slow,
especially on a phone.

## Decision
We will fetch place-name matches from **Nominatim**
(`nominatim.openstreetmap.org/search`), OSM's own geocoding service — free,
no API key, same OSM ecosystem the tiles already use — via a new
`src/lib/searchPlaces.ts`, `src/hooks/usePlaceSearch.ts`, and
`src/components/LocationSearch.tsx`, rendered inside the existing
`LocationMap` component. Selecting a result flies the map to it and reports
the coordinates through the exact same `onLocationSelected` →
`LocationForm.setCoordinates` pipeline a map click already uses —
`Location.source` stays `'manual'`, same reasoning ADR-005 used for map
clicks. `App.tsx` and `LocationForm` require no changes.

Verified live: Nominatim's CORS is open for direct browser `fetch()`, no
custom headers needed — its usage policy accepts the browser's automatic
`Referer` (already sent cross-origin under the Caddyfile's
`Referrer-Policy: strict-origin-when-cross-origin`) as sufficient client
identification. The Caddyfile's `connect-src` gets one more host,
`https://nominatim.openstreetmap.org`.

Nominatim's usage policy caps requests at **1/second**. As a static,
backend-less app (ADR-002), there is no server-side proxy or cache that
could enforce that centrally — the mitigation is entirely client-side:
`usePlaceSearch` debounces 500ms, requires a minimum 3-character query, and
aborts a still-in-flight request when a newer query supersedes it. This is
best-effort, not an enforceable guarantee — the same posture ADR-005
already accepted for OpenFreeMap's fair-use tile policy.

The result list is a plain inline `<ul>` of buttons, not a full ARIA
combobox/listbox (roving tabindex, `aria-activedescendant`) — a deliberate
scope decision matching this codebase's existing accessibility bar (labeled
inputs, `role="alert"` for real errors, no prior complex widget patterns).

**E2E testing policy differs from ADR-005's**: OpenFreeMap is explicitly
funded/designed for unlimited direct embedding, so `location-map.spec.ts`
hits it for real. Nominatim's public instance is fair-use-capped and its
policy explicitly discourages building an automated service around it —
every `location-search.spec.ts` test therefore intercepts it via
`page.route()` with a fixture response and never calls it for real,
including the simulated-failure test.

## Consequences

### Positive
- Materially faster than panning for anywhere not already near the map's
  current view.
- Fully independent of map-click and manual entry — a failed or slow
  search never blocks the existing fallbacks.

### Negative
- A second third-party host is now trusted by the CSP.
- Unlike ADR-005's map (which only implicitly discloses the visible map
  *viewport* to OpenFreeMap via tile requests), the user's **typed search
  query** — free text they typed with intent — is sent to Nominatim. This
  is a more directly informative disclosure than an implicit viewport, and
  is only sent when the search box is actually used.

### Risks
- Same risk class as ADR-005: Nominatim's public instance is community/
  donation-run with no SLA. If it becomes unreliable, the fix is a
  provider swap behind `searchPlaces` (e.g. to Photon,
  `photon.komoot.io`) — no changes needed to `LocationSearch`,
  `LocationMap`, or `App.tsx`.
- The client-side debounce/abort mitigation is best-effort; a user (or
  script) could in principle exceed 1 req/s. Accepted for the same reason
  ADR-005 accepted OpenFreeMap's fair-use exposure: no backend exists to
  enforce it more strictly (ADR-002).

## Alternatives Considered
1. **Photon** (`photon.komoot.io`, a Nominatim-derived geocoder): Rejected
   as the primary choice — also free/keyless, but adds a second geocoding
   vendor's trust/CSP surface for no clear benefit over staying within the
   same OSM/Nominatim ecosystem the tiles already use. Documented here as
   the fallback if Nominatim ever needs replacing.
2. **MapTiler / Google Places geocoding**: Rejected — same paid-API-key
   reasoning as ADR-005's tile-provider decision.
3. **No search, pan/zoom only**: Rejected — doesn't address the request;
   the map-click and manual-entry paths remain fully intact regardless.
