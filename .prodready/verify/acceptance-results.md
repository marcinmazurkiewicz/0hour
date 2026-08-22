# Acceptance Test Results

Generated: 2026-08-22
Test Framework: Playwright (`Mobile Chrome` / Pixel 7 device profile)

## Summary

| Status | Count |
|--------|-------|
| ✓ Passed | 11 |
| ✗ Failed | 0 |
| ⊘ Skipped | 0 |
| **Total** | **11** |

(60 additional unit/component tests — Vitest — also pass; see `.prodready/verify/spec-compliance.md` for the full traceability including unit-level coverage. This report focuses on the E2E/acceptance layer.)

## Test Traceability

| User Story | Feature File | E2E Test | Result |
|------------|--------------|----------|--------|
| US-003 | location-input.feature | `geolocation granted shows the clocks, not the manual form` | ✓ Pass |
| US-004 | location-input.feature | `geolocation denied falls back to the manual form` | ✓ Pass |
| US-004 | location-input.feature | `valid manual coordinates show the clocks` | ✓ Pass |
| US-004 | location-input.feature | `invalid manual coordinates show a validation error and do not submit` | ✓ Pass |
| US-004 | location-input.feature | `can switch to manual entry after geolocation succeeded` | ✓ Pass |
| US-001 | zero-hour-time-conversion.feature | `shows both a system time and a Zero Hour Time clock, each formatted HH:MM:SS` | ✓ Pass |
| US-002 | zero-hour-time-conversion.feature | `the clocks tick forward without a page reload` | ✓ Pass |
| US-005 | sunrise-accuracy.feature | `a known location shows a live clock, not an error state` | ✓ Pass |
| US-006 | sunrise-accuracy.feature | `a confirmed polar-night location shows the no-sunrise message, not a broken clock` | ✓ Pass |
| US-007 | mobile-experience.feature | `the page never scrolls horizontally at a phone viewport width` | ✓ Pass |
| US-007 | mobile-experience.feature | `form and buttons meet a minimum touch target size` | ✓ Pass |

All 7 user stories have at least one passing E2E test; the deeper per-story acceptance criteria are additionally covered at the unit/component level (see `spec-compliance.md`).

## Test Details

### location-input.spec.ts (5 tests, 2.9s)

- ✓ geolocation granted shows the clocks, not the manual form
- ✓ geolocation denied falls back to the manual form
- ✓ valid manual coordinates show the clocks
- ✓ invalid manual coordinates show a validation error and do not submit
- ✓ can switch to manual entry after geolocation succeeded

### zero-hour-time-conversion.spec.ts (2 tests)

- ✓ shows both a system time and a Zero Hour Time clock, each formatted HH:MM:SS
- ✓ the clocks tick forward without a page reload

### sunrise-accuracy.spec.ts (2 tests)

- ✓ a known location shows a live clock, not an error state
- ✓ a confirmed polar-night location shows the no-sunrise message, not a broken clock (browser clock pinned to 2026-01-15, inside the independently-confirmed Longyearbyen polar night window)

### mobile-experience.spec.ts (2 tests)

- ✓ the page never scrolls horizontally at a phone viewport width
- ✓ form and buttons meet a minimum touch target size

## Failures

None.

## Result

**All acceptance tests passed: ✓ (11/11 E2E, 60/60 unit/component)**
