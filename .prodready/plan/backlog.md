# Implementation Backlog

## Sprint 1: Foundation

### TASK-001: Project Scaffolding
**Priority**: P0 | **Estimate**: 2h | **Status**: Done

**Description**:
Initialize a Vite + React 19 + TypeScript project, replacing the generic Spring Boot skeleton (`build.gradle.kts`, `src/main/java/...`, etc. — removed per ADR-002). Configure ESLint + Prettier, strict TypeScript, and base folder structure (`src/components`, `src/lib`, `src/hooks`, `src/types`).

Completed during `/prodready.scaffold` (not Implement) because a real npm project was needed to make the Dockerfile/CI/Makefile verifiable — see `.prodready/design/architecture/tech-stack.md` for the actual pinned versions. `src/components`, `src/lib`, `src/hooks`, `src/types` are created as needed starting with TASK-003/TASK-005, not pre-created empty.

**Acceptance Criteria**:
- [x] Vite + React 19 + TypeScript project initialized at repo root
- [x] TypeScript strict mode enabled (Vite's `react-ts` template default)
- [x] ESLint + Prettier configured and passing on the empty scaffold
- [x] Base folder structure — `src/` exists; feature subfolders created as tasks need them
- [x] Old Spring Boot/Gradle/Java files removed (moved to scratchpad backup, not in repo)
- [x] `npm run dev` serves a blank app locally (verified via `docker compose up`, HTTP 200)

**Blocked by**: None
**Blocks**: TASK-002, TASK-003, TASK-005, TASK-007

---

### TASK-002: Design Tokens & Base Styles
**Priority**: P0 | **Estimate**: 1h | **Status**: Ready

**Description**:
Implement `design/ui/tokens.md` as CSS custom properties (colors, typography, spacing, radius) in a global stylesheet, including the monospace clock font and dark-first neutral palette.

**Acceptance Criteria**:
- [ ] CSS custom properties defined for all token categories from `tokens.md`
- [ ] Global base styles (font stack, background/text colors) applied
- [ ] Tokens are usable from any component via CSS variables

**Blocked by**: TASK-001
**Blocks**: TASK-011

---

### TASK-003: Sunrise Calculation Utility
**Priority**: P0 | **Estimate**: 2h | **Status**: Ready

**Description**:
Implement `getSunrise(latitude, longitude, date): Date | null` wrapping `suncalc`, returning `null` when no sunrise occurs (polar day/night — US-006). Pure function, no React dependency, in `src/lib`.

**Acceptance Criteria**:
- [ ] `getSunrise` returns a correct `Date` for typical coordinates (US-005 AC1)
- [ ] Returns `null` (not a throw, not a wrong default) for polar coordinates/dates with no sunrise
- [ ] Input validated against Location value object ranges (-90..90 / -180..180) from `data-model/entities.md`
- [ ] Unit tests cover equator, mid-latitude, and near-polar-circle cases (US-005 AC2)

**Blocked by**: TASK-001
**Blocks**: TASK-004, TASK-009

---

### TASK-004: Zero Hour Time Conversion Utility
**Priority**: P0 | **Estimate**: 2h | **Status**: Ready

**Description**:
Implement the core conversion math: given `systemTime`, today's sunrise, and tomorrow's sunrise, compute a `ZeroHourTimeResult` (elapsed time since sunrise, estimated day length) per `data-model/entities.md`.

**Acceptance Criteria**:
- [ ] At the exact moment of sunrise, elapsed time is `00:00:00` (US-001 AC1)
- [ ] Elapsed time N hours/M minutes after sunrise is computed correctly (US-001 AC2)
- [ ] Day length is derived from the actual interval between today's and tomorrow's sunrise, not hardcoded to 24h (US-001 AC3)
- [ ] Unit tests cover a day-length interval longer and shorter than 24h

**Blocked by**: TASK-003
**Blocks**: TASK-006

---

## Sprint 2: Core Features

### TASK-005: Geolocation Hook
**Priority**: P0 | **Estimate**: 2h | **Status**: Ready

**Description**:
Implement `useGeolocation()` wrapping the browser Geolocation API, exposing state: `pending | granted | denied | unsupported`, with the resulting `Location`.

**Acceptance Criteria**:
- [ ] Requests position on mount, exposes `pending` state while awaiting the browser prompt (US-003 AC2)
- [ ] On grant, exposes coordinates with `source: GEOLOCATION`
- [ ] On denial or unsupported browser, exposes a distinguishable state (feeds TASK-008's fallback logic)
- [ ] Unit tests mock `navigator.geolocation` for each state

**Blocked by**: TASK-001
**Blocks**: TASK-008

---

### TASK-006: Live ClockDisplay Component
**Priority**: P0 | **Estimate**: 3h | **Status**: Ready

**Description**:
Build the `ClockDisplay` component and a `useZeroHourClock(location)` hook that ticks at least once per second, recomputing elapsed time from `Date.now()` each tick (not accumulating interval ticks) to avoid drift (US-002).

**Acceptance Criteria**:
- [ ] Renders both system time and Zero Hour Time, updating at least every second (US-002 AC1)
- [ ] No visible full-page reload/flicker on tick (US-002 AC2)
- [ ] After a simulated 10-minute run in tests, displayed time matches expected wall-clock time within sub-second tolerance — no accumulated drift (US-002 AC3)
- [ ] Component tests using fake timers

**Blocked by**: TASK-004
**Blocks**: TASK-010

---

### TASK-007: LocationForm Component
**Priority**: P0 | **Estimate**: 2h | **Status**: Ready

**Description**:
Build the manual coordinate entry form with validation (-90..90 latitude, -180..180 longitude) per US-004.

**Acceptance Criteria**:
- [ ] Valid coordinates within range are accepted and submitted (US-004 AC2)
- [ ] Out-of-range or malformed input shows a clear inline validation error and does not submit (US-004 AC3)
- [ ] Accessible on mobile touch targets (feeds US-007)
- [ ] Component tests cover valid and invalid submissions

**Blocked by**: TASK-001
**Blocks**: TASK-008

---

### TASK-008: Location State Orchestration
**Priority**: P0 | **Estimate**: 3h | **Status**: Ready

**Description**:
Wire `useGeolocation` and `LocationForm` into the app's location state machine: auto-detect on load → on denial/unsupported, show `LocationForm` → once located (either source), allow switching to manual entry at any time (US-003, US-004).

**Acceptance Criteria**:
- [ ] Granted geolocation flows straight to the clock view with no manual form shown (US-003 AC1)
- [ ] Denied/unsupported geolocation automatically shows `LocationForm` (US-004 AC1)
- [ ] A visible action lets the user switch to manual entry even after auto-detection succeeded (US-004 AC4)
- [ ] State transitions covered by component tests

**Blocked by**: TASK-005, TASK-007
**Blocks**: TASK-010

---

### TASK-009: NoSunriseMessage Component
**Priority**: P1 | **Estimate**: 1h | **Status**: Ready

**Description**:
Display a clear message (not a broken/default value) when `getSunrise` returns `null` for the active location and date (US-006), with a way back to `LocationForm`.

**Acceptance Criteria**:
- [ ] Shown instead of clock values when sunrise is unavailable (US-006 AC1)
- [ ] Manual location entry remains reachable from this state (US-006 AC2)

**Blocked by**: TASK-003
**Blocks**: TASK-010

---

### TASK-010: App Screen Composition
**Priority**: P0 | **Estimate**: 3h | **Status**: Ready

**Description**:
Assemble `AppShell`, `Header`, `Footer`, and the four screen states (Loading / Located / No sunrise / Manual entry) from `design/ui/components.md` into the complete app.

**Acceptance Criteria**:
- [ ] All four screen states render the correct component composition
- [ ] `LocationSourceBadge` correctly reflects geolocation vs. manual source
- [ ] Full happy-path flow (load → locate → see live clock) works manually in a browser

**Blocked by**: TASK-006, TASK-008, TASK-009
**Blocks**: TASK-011, TASK-014

---

## Sprint 3: Polish & Validation

### TASK-011: Mobile-First Responsive Polish
**Priority**: P0 | **Estimate**: 2h | **Status**: Ready

**Description**:
Verify and adjust layout for 360-430px viewports, ensure touch targets are adequately sized, and check load weight (US-007).

**Acceptance Criteria**:
- [ ] No horizontal scroll at 360-430px widths (US-007 AC1)
- [ ] Buttons/inputs meet a minimum touch target size (US-007 AC2)
- [ ] Production bundle has no unnecessary heavy assets (US-007 AC3)

**Blocked by**: TASK-002, TASK-010
**Blocks**: TASK-013

---

### TASK-012: Sunrise Accuracy Test Suite
**Priority**: P0 | **Estimate**: 2h | **Status**: Ready

**Description**:
Build a dedicated unit test suite validating `getSunrise` (TASK-003) against known reference sunrise times across multiple latitudes and both summer/winter dates (US-005).

**Acceptance Criteria**:
- [ ] Reference comparison for a known location/date matches within a few minutes of tolerance (US-005 AC1)
- [ ] Equator, mid-latitude, and near-polar-circle cases all pass (US-005 AC2)
- [ ] Same location, summer vs. winter date, shows the correct seasonal shift (US-005 AC3)

**Blocked by**: TASK-003
**Blocks**: TASK-013

---

### TASK-013: End-to-End Test Suite
**Priority**: P1 | **Estimate**: 3h | **Status**: Ready

**Description**:
Implement Playwright E2E tests mapped from the four `.feature` files in `define/test-scenarios/`, run against a mobile viewport.

**Acceptance Criteria**:
- [ ] Each scenario in `zero-hour-time-conversion.feature`, `location-input.feature`, `sunrise-accuracy.feature`, and `mobile-experience.feature` has a corresponding Playwright test
- [ ] Tests run against a mobile viewport (360-430px)
- [ ] Geolocation permission grant/deny is simulated via Playwright's browser context APIs

**Blocked by**: TASK-011, TASK-012
**Blocks**: None

---

### TASK-014: Loading & Accessibility Polish
**Priority**: P1 | **Estimate**: 2h | **Status**: Ready

**Description**:
Polish the loading state (spinner while geolocation is pending) and basic accessibility (labels, focus order, color contrast against the dark palette).

**Acceptance Criteria**:
- [ ] Loading indicator shown during geolocation pending state, never a blank/broken screen (US-003 AC2)
- [ ] Form fields have associated labels
- [ ] Text/background contrast meets WCAG AA against `tokens.md` palette

**Blocked by**: TASK-010
**Blocks**: None

---

## Task Summary

| Sprint | Tasks | Total Estimate |
|--------|-------|----------------|
| Sprint 1 | TASK-001 to TASK-004 | 7h |
| Sprint 2 | TASK-005 to TASK-010 | 14h |
| Sprint 3 | TASK-011 to TASK-014 | 9h |
| **Total** | **14 tasks** | **30h** |
