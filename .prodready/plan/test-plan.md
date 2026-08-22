# Test Plan

## Testing Strategy

No backend exists (ADR-002), so this test plan has no API/integration/database/auth test layer — the generic ProdReady template's "Integration Tests" section (API endpoints, DB operations, auth flow) does not apply. The pyramid instead weights heavily toward unit tests on the two pieces of pure logic where correctness is the entire point of the product: sunrise calculation and Zero Hour Time conversion.

### Test Pyramid

```
        /\
       /  \  E2E (15%) — Playwright, mobile viewport
      /----\
     /      \  Component (25%) — React Testing Library
    /--------\
   /          \  Unit (60%) — sunrise math, time conversion, hooks
  /-----------\
```

## Unit Tests

**Coverage Target**: 80%+, with `src/lib/sunrise.ts` and `src/lib/zeroHourTime.ts` held to a stricter bar since they implement the project's #1 non-negotiable (accuracy).

| Module | What to Test |
|--------|--------------|
| `lib/sunrise.ts` (TASK-003) | Correct sunrise time across latitudes/seasons; `null` return for no-sunrise (polar) cases |
| `lib/zeroHourTime.ts` (TASK-004) | Elapsed-time-since-sunrise math; variable day-length scaling |
| `hooks/useGeolocation.ts` (TASK-005) | State transitions: pending → granted / denied / unsupported |
| `hooks/useZeroHourClock.ts` (TASK-006) | Per-tick recomputation from `Date.now()`, no drift over simulated time |

**Framework**: Vitest
**Location**: `src/**/*.test.ts` (co-located) or `tests/unit/`

## Component Tests

**What to Test**:
- `ClockDisplay` renders and ticks (fake timers)
- `LocationForm` validation (accepts valid ranges, rejects invalid)
- `NoSunriseMessage` renders when sunrise is unavailable and keeps the manual-entry path reachable
- Location state orchestration (`TASK-008`): correct component shown per state

**Framework**: Vitest + React Testing Library
**Location**: `src/components/**/*.test.tsx`

## E2E Tests

**What to Test**: the four Gherkin feature files from Define, executed end-to-end against a real (mobile-emulated) browser.

**Framework**: Playwright
**Location**: `tests/e2e/`

### E2E Scenarios (traced to feature files)

```markdown
- [ ] Zero Hour Time matches sunrise / elapsed / variable day length — zero-hour-time-conversion.feature
- [ ] Clock updates live without reload / no drift — zero-hour-time-conversion.feature
- [ ] Geolocation granted → clock shown, no form — location-input.feature
- [ ] Geolocation denied → manual form shown — location-input.feature
- [ ] Manual valid/invalid coordinate submission — location-input.feature
- [ ] Switch to manual entry from auto-detected state — location-input.feature
- [ ] Sunrise accuracy spot-check for a known location — sunrise-accuracy.feature
- [ ] Polar no-sunrise message + location change still available — sunrise-accuracy.feature
- [ ] Mobile viewport layout, no horizontal scroll — mobile-experience.feature
- [ ] Touch target sizing — mobile-experience.feature
```

Geolocation permission grant/deny is simulated via Playwright's browser context `geolocation`/`permissions` APIs rather than a real device prompt.

## Test Data

### Fixtures

```typescript
// tests/fixtures/locations.ts
export const warsaw = { latitude: 52.2297, longitude: 21.0122 };   // mid-latitude reference
export const equator = { latitude: 0, longitude: 0 };
export const nearPolar = { latitude: 66.0, longitude: 25.0 };       // near, not within, the Arctic Circle
export const polarNight = { latitude: 78.0, longitude: 15.0 };      // Svalbard — genuine polar night case
```

No seed data / database is needed — all fixtures are plain in-memory values.

## CI Integration

Tests run on every push/PR (finalized in `/prodready.scaffold`):
1. Lint check
2. TypeScript check (`tsc --noEmit`)
3. Unit + component tests (Vitest)
4. E2E tests (Playwright) — added in Build phase per AGENTS.md phase mapping

## Traceability

| User Story | Feature File | E2E Test |
|------------|--------------|----------|
| US-001 | zero-hour-time-conversion.feature | zero-hour-time-conversion.spec.ts |
| US-002 | zero-hour-time-conversion.feature | zero-hour-time-conversion.spec.ts |
| US-003 | location-input.feature | location-input.spec.ts |
| US-004 | location-input.feature | location-input.spec.ts |
| US-005 | sunrise-accuracy.feature | sunrise-accuracy.spec.ts (+ unit suite, TASK-012) |
| US-006 | sunrise-accuracy.feature | sunrise-accuracy.spec.ts |
| US-007 | mobile-experience.feature | mobile-experience.spec.ts |
