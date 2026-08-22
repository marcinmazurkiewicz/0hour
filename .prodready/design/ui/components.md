# UI Components

Scoped to this app's actual single-screen scope (US-001 through US-007) — no generic CRUD/auth components, since none apply (ADR-003).

## Primitives
- [ ] Button (primary — "Use manual location", secondary — "Try location again")
- [ ] TextInput (numeric, for latitude/longitude entry)
- [ ] InlineError (validation message under a form field)
- [ ] Spinner / LoadingIndicator (while awaiting geolocation)

## Composite
- [ ] ClockDisplay — renders one clock face (label + HH:MM:SS), reused for both "System Time" and "Zero Hour Time" (US-001, US-002)
- [ ] LocationForm — manual latitude/longitude entry with validation (US-004)
- [ ] GeolocationPrompt — initial state while the browser permission prompt is pending/undecided (US-003)
- [ ] NoSunriseMessage — shown when `sunriseAvailable` is false (polar day/night, US-006), with a link/button back to LocationForm
- [ ] LocationSourceBadge — small indicator showing whether the active location came from geolocation or manual entry, with a link to switch (US-004)

## Layout
- [ ] AppShell — single-column, mobile-first container, max-width capped for larger screens
- [ ] Header — app title ("ZeroHourClock")
- [ ] Footer — minimal attribution / link to the source concept (no tracking, no analytics scripts)

## Screen States (drives component composition)
1. **Loading** — GeolocationPrompt + Spinner
2. **Located (auto or manual)** — two ClockDisplay instances + LocationSourceBadge
3. **No sunrise today** — NoSunriseMessage + LocationForm entry point
4. **Manual entry** — LocationForm (shown on denial, unsupported browser, or user-initiated location change)
