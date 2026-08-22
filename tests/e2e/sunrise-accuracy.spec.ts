import { expect, test } from '@playwright/test'

// Maps to define/test-scenarios/sunrise-accuracy.feature (US-005, US-006)
// Deep numeric accuracy is unit-tested (sunrise.accuracy.test.ts); this
// verifies the real browser correctly wires location -> calculation -> UI.

test.describe('Sunrise accuracy (browser integration)', () => {
  test('a known location shows a live clock, not an error state', async ({ page }) => {
    await page.goto('/')

    await page.getByLabel(/latitude/i).fill('52.2297')
    await page.getByLabel(/longitude/i).fill('21.0122')
    await page.getByRole('button', { name: /use this location/i }).click()

    await expect(page.getByText('Zero Hour Time', { exact: true })).toBeVisible()
  })

  test('a confirmed polar-night location shows the no-sunrise message, not a broken clock', async ({
    page,
  }) => {
    // Pin the browser clock inside the independently-confirmed
    // 2025-11-14 to 2026-01-29 Longyearbyen polar night window (see
    // sunrise.test.ts) — the app reads the real device clock, and the
    // actual test-run date is outside that window.
    await page.clock.install({ time: new Date('2026-01-15T12:00:00Z') })
    await page.goto('/')

    await page.getByLabel(/latitude/i).fill('78.2232')
    await page.getByLabel(/longitude/i).fill('15.6267')
    await page.getByRole('button', { name: /use this location/i }).click()

    await expect(page.getByText(/doesn't rise|does not rise/i)).toBeVisible()
    await expect(page.getByRole('button', { name: /change location/i })).toBeVisible()
  })
})
