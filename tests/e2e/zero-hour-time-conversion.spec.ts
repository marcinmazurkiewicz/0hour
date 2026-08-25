import { expect, test } from '@playwright/test'

// Maps to define/test-scenarios/zero-hour-time-conversion.feature (US-001, US-002)

const WARSAW = { latitude: 52.2297, longitude: 21.0122 }
const TIME_RE = /^\d{2}:\d{2}:\d{2}$/

test.describe('Zero Hour Time conversion', () => {
  test.beforeEach(async ({ context }) => {
    await context.grantPermissions(['geolocation'])
    await context.setGeolocation(WARSAW)
  })

  test('shows both a system time and a Zero Hour Time clock, each formatted HH:MM:SS', async ({
    page,
  }) => {
    await page.goto('/')
    await page.getByRole('button', { name: /my location/i }).click()

    const systemTime = page.locator('.clock-display', { hasText: 'System Time' })
    const zeroHourTime = page.locator('.clock-display', { hasText: 'Zero Hour Time' })

    await expect(systemTime.locator('.clock-display__time')).toHaveText(TIME_RE)
    await expect(zeroHourTime.locator('.clock-display__time')).toHaveText(TIME_RE)
  })

  test('the clocks tick forward without a page reload', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: /my location/i }).click()

    const systemTimeValue = page
      .locator('.clock-display', { hasText: 'System Time' })
      .locator('.clock-display__time')
    const before = await systemTimeValue.textContent()

    // Real wait for >1s so the 1-second interval fires at least once (US-002 AC1).
    await page.waitForTimeout(1500)
    const after = await systemTimeValue.textContent()

    expect(after).not.toBe(before)
  })
})
