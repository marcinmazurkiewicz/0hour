import { expect, test } from '@playwright/test'

// Maps to define/test-scenarios/location-input.feature (US-003, US-004)

test.describe('Location input', () => {
  // Geolocation is never requested on load — only in response to the "My
  // location" button. Without this, some mobile browsers silently deny (or
  // never even show the permission prompt for) an unrequested attempt,
  // especially over plain HTTP to a LAN address, which used to surface as
  // an inexplicable "denied" error before the user had done anything.
  test('lands on the manual-entry screen without ever requesting geolocation, even when permission is granted', async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['geolocation'])
    await context.setGeolocation({ latitude: 52.2297, longitude: 21.0122 })

    await page.goto('/')

    await expect(page.getByLabel(/latitude/i)).toBeVisible()
    await expect(page.getByRole('button', { name: /my location/i })).toBeVisible()
    await expect(page.getByRole('alert')).not.toBeVisible()
    await expect(page.getByText('System Time', { exact: true })).not.toBeVisible()
  })

  test('clicking "My location" with permission granted shows the clocks', async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['geolocation'])
    await context.setGeolocation({ latitude: 52.2297, longitude: 21.0122 })
    await page.goto('/')

    await page.getByRole('button', { name: /my location/i }).click()

    await expect(page.getByText('System Time', { exact: true })).toBeVisible()
    await expect(page.getByLabel(/latitude/i)).not.toBeVisible()
  })

  test('clicking "My location" with permission denied explains why and lets the user retry', async ({
    page,
    context,
  }) => {
    // No permission granted — Chromium denies the geolocation prompt by default.
    await context.clearPermissions()
    await page.goto('/')

    await page.getByRole('button', { name: /my location/i }).click()

    await expect(page.getByRole('alert')).toContainText(/denied/i)
    await expect(page.getByLabel(/latitude/i)).toBeVisible()

    // Retrying re-attempts geolocation (still denied in this browser
    // context) rather than crashing or getting stuck.
    await page.getByRole('button', { name: /my location/i }).click()
    await expect(page.getByRole('alert')).toContainText(/denied/i)
  })

  test('valid manual coordinates show the clocks', async ({ page, context }) => {
    await context.clearPermissions()
    await page.goto('/')

    await page.getByLabel(/latitude/i).fill('52.2297')
    await page.getByLabel(/longitude/i).fill('21.0122')
    await page.getByRole('button', { name: /use this location/i }).click()

    await expect(page.getByText('System Time', { exact: true })).toBeVisible()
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
    await expect(page.getByText('System Time', { exact: true })).not.toBeVisible()
  })

  test('can switch to manual entry after geolocation succeeded', async ({ page, context }) => {
    await context.grantPermissions(['geolocation'])
    await context.setGeolocation({ latitude: 52.2297, longitude: 21.0122 })
    await page.goto('/')

    await page.getByRole('button', { name: /my location/i }).click()
    await expect(page.getByText('System Time', { exact: true })).toBeVisible()

    await page.getByRole('button', { name: /different location/i }).click()

    await expect(page.getByLabel(/latitude/i)).toBeVisible()
  })
})
