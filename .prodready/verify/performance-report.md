# Performance Report

Generated: 2026-08-22

Method: `npm run build` (production build) → `vite preview` (serves the real static `dist/` output, same as the Caddy production image) → Lighthouse, mobile form factor, against `http://localhost:4173/`.

```
npx lighthouse http://localhost:4173/ --output json \
  --chrome-flags="--headless=new --no-sandbox" \
  --preset=perf --form-factor=mobile --screenEmulation.mobile
```

## Core Web Vitals (Lighthouse lab data, mobile)

| Metric | Value | Target | Status |
|--------|-------|--------|--------|
| Largest Contentful Paint (LCP) | 1.5s | < 2.5s | ✓ Pass |
| First Contentful Paint (FCP) | 1.5s | — | ✓ |
| Cumulative Layout Shift (CLS) | 0 | < 0.1 | ✓ Pass |
| Total Blocking Time (TBT) | 0ms | — | ✓ |
| Max Potential First Input Delay | 20ms | < 100ms | ✓ Pass |
| Speed Index | 1.3s | — | ✓ |
| Time to Interactive | 1.5s | — | ✓ |
| **Lighthouse Performance Score** | **99/100** | > 90 | ✓ Pass |

FID itself is a field metric (real-user, not lab-measurable); Max Potential FID is Lighthouse's lab proxy for it and is well under target.

## Network Payload

| Asset | Transfer size (gzip) |
|---|---|
| `index.html` | 0.7 kB |
| `index-*.js` | 63.1 kB |
| `index-*.css` | 1.3 kB |
| `favicon.svg` | 1.8 kB |
| **Total** | **~67 kB** |

## API Performance

Not applicable — there is no API/backend to measure (see [ADR-002](../design/architecture/adr/ADR-002-no-backend-no-database.md)). The equivalent concern for this architecture is client-side compute cost, covered below.

## Client-Side Compute

- `getSunrise` (suncalc-based) and `computeZeroHourTime` are both pure, synchronous, sub-millisecond functions — no measurable cost, confirmed by the Vitest suite running 60 tests (many invoking these functions repeatedly) in under 0.5s total.
- The live clock re-renders once per second (`useZeroHourClock`); TBT of 0ms confirms this doesn't cause main-thread jank.

## Database

Not applicable — no database exists (ADR-002).

## Bundle Analysis

| Metric | Value | Target | Status |
|--------|-------|--------|--------|
| Initial JS (gzip) | 63.1 kB | < 200 kB | ✓ Pass |
| Total transfer (gzip) | ~67 kB | — | ✓ |

Well under budget — there's no router, no state management library, no UI component library, and no icon font; `suncalc` is the only non-trivial runtime dependency.

## Optimization Recommendations

None required to meet the stated targets. If the bundle grows meaningfully in the future, code-splitting is available via Vite's default Rollup output, but isn't warranted at the current size.

## Result

**Status: PASSED** — all applicable targets met; Lighthouse Performance 99/100.
