import { expect, test } from '@playwright/test'

// Maps to define/test-scenarios/location-input.feature (US-003, US-004)

test.describe('Location input', () => {
  test('geolocation granted shows the clocks, not the manual form', async ({ page, context }) => {
    await context.grantPermissions(['geolocation'])
    await context.setGeolocation({ latitude: 52.2297, longitude: 21.0122 })

    await page.goto('/')

    await expect(page.getByText('System Time')).toBeVisible()
    await expect(page.getByLabel(/latitude/i)).not.toBeVisible()
  })

  test('geolocation denied falls back to the manual form', async ({ page, context }) => {
    // No permission granted — Chromium denies the geolocation prompt by default.
    await context.clearPermissions()

    await page.goto('/')

    await expect(page.getByLabel(/latitude/i)).toBeVisible()
    await expect(page.getByLabel(/longitude/i)).toBeVisible()
  })

  test('explains why geolocation failed and lets the user retry', async ({ page, context }) => {
    await context.clearPermissions()
    await page.goto('/')

    await expect(page.getByRole('alert')).toContainText(/denied/i)
    const retryButton = page.getByRole('button', { name: /try again/i })
    await expect(retryButton).toBeVisible()

    // Retrying re-attempts geolocation (still denied in this browser
    // context) rather than crashing or getting stuck.
    await retryButton.click()
    await expect(page.getByLabel(/latitude/i)).toBeVisible()
    await expect(page.getByRole('alert')).toContainText(/denied/i)
  })

  test('valid manual coordinates show the clocks', async ({ page, context }) => {
    await context.clearPermissions()
    await page.goto('/')

    await page.getByLabel(/latitude/i).fill('52.2297')
    await page.getByLabel(/longitude/i).fill('21.0122')
    await page.getByRole('button', { name: /use this location/i }).click()

    await expect(page.getByText('System Time')).toBeVisible()
    await expect(page.getByText(/entered manually/i)).toBeVisible()
  })

  test('invalid manual coordinates show a validation error and do not submit', async ({
    page,
    context,
  }) => {
    await context.clearPermissions()
    await page.goto('/')

    await page.getByLabel(/latitude/i).fill('200')
    await page.getByLabel(/longitude/i).fill('21.0122')
    await page.getByRole('button', { name: /use this location/i }).click()

    await expect(page.getByText(/enter a latitude between/i)).toBeVisible()
    await expect(page.getByText('System Time')).not.toBeVisible()
  })

  test('can switch to manual entry after geolocation succeeded', async ({ page, context }) => {
    await context.grantPermissions(['geolocation'])
    await context.setGeolocation({ latitude: 52.2297, longitude: 21.0122 })
    await page.goto('/')

    await expect(page.getByText('System Time')).toBeVisible()
    await page.getByRole('button', { name: /different location/i }).click()

    await expect(page.getByLabel(/latitude/i)).toBeVisible()
  })
})
