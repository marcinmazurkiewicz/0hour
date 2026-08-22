# Design Tokens

Theme: warm sunrise palette (fits the "zero hour = sunrise" concept), legible outdoors on a phone screen, works in both light and dark ambient conditions since the app may be checked at any time of day.

## Colors

### Brand
- primary: #F97316 (sunrise orange)
- primary-dark: #C2410C
- secondary: #6366F1 (twilight indigo — used for the "system time" clock, to visually distinguish it from the "zero hour" clock)

### Semantic
- success: #22C55E
- warning: #F59E0B
- error: #EF4444
- info: #6366F1

### Neutral (dark-first — clock apps are commonly viewed in low light)
- background: #0F172A
- surface: #1E293B
- text-primary: #F8FAFC
- text-secondary: #94A3B8
- border: #334155

## Typography

- font-family (UI text): system-ui, -apple-system, "Segoe UI", sans-serif
- font-family (clock digits): "SF Mono", "Roboto Mono", ui-monospace, monospace — fixed-width so the ticking seconds don't cause layout shift
- font-size-xs: 0.75rem
- font-size-sm: 0.875rem
- font-size-base: 1rem
- font-size-lg: 1.125rem
- font-size-xl: 1.25rem
- font-size-clock: 2.5rem (the two clock readouts — the dominant element on a single-screen app)

## Spacing

- spacing-1: 0.25rem
- spacing-2: 0.5rem
- spacing-3: 0.75rem
- spacing-4: 1rem
- spacing-6: 1.5rem
- spacing-8: 2rem

## Border Radius

- radius-sm: 0.25rem
- radius-md: 0.375rem
- radius-lg: 0.5rem
- radius-full: 9999px

## Shadows

- shadow-sm: 0 1px 2px rgba(0,0,0,0.24)
- shadow-md: 0 4px 6px rgba(0,0,0,0.32)
