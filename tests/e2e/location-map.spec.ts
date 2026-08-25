import { expect, test } from '@playwright/test'

// Covers the OpenFreeMap/MapLibre click-to-pick location picker, shown
// alongside the manual entry form (tests/e2e/location-input.spec.ts) when
// geolocation isn't available.

test.describe('Location map picker', () => {
  test('clicking the map fills the manual coordinate fields', async ({ page, context }) => {
    await context.clearPermissions()
    await page.goto('/')

    const map = page.getByRole('application', { name: /location map/i })
    await expect(map).toBeVisible()

    const canvas = map.locator('canvas.maplibregl-canvas')
    await expect(canvas).toBeVisible()
    const box = await canvas.boundingBox()
    if (!box) {
      throw new Error('map canvas has no bounding box')
    }

    // The map is centered on [0, 0] at load, so clicking its exact center
    // should select coordinates close to (0, 0).
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)

    const latitude = await page.getByLabel(/latitude/i).inputValue()
    const longitude = await page.getByLabel(/longitude/i).inputValue()
    expect(Math.abs(Number(latitude))).toBeLessThan(2)
    expect(Math.abs(Number(longitude))).toBeLessThan(2)
  })

  test('clicking again moves the same marker instead of adding a new one', async ({
    page,
    context,
  }) => {
    await context.clearPermissions()
    await page.goto('/')

    const map = page.getByRole('application', { name: /location map/i })
    const canvas = map.locator('canvas.maplibregl-canvas')
    await expect(canvas).toBeVisible()
    const box = await canvas.boundingBox()
    if (!box) {
      throw new Error('map canvas has no bounding box')
    }

    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
    await expect(page.locator('.maplibregl-marker')).toHaveCount(1)
    const firstLatitude = await page.getByLabel(/latitude/i).inputValue()

    await page.mouse.click(box.x + box.width / 4, box.y + box.height / 4)
    await expect(page.locator('.maplibregl-marker')).toHaveCount(1)

    await expect.poll(() => page.getByLabel(/latitude/i).inputValue()).not.toBe(firstLatitude)
  })

  test('a location picked on the map can be submitted like manual entry', async ({
    page,
    context,
  }) => {
    await context.clearPermissions()
    await page.goto('/')

    const map = page.getByRole('application', { name: /location map/i })
    const canvas = map.locator('canvas.maplibregl-canvas')
    await expect(canvas).toBeVisible()
    const box = await canvas.boundingBox()
    if (!box) {
      throw new Error('map canvas has no bounding box')
    }

    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
    await expect(page.getByLabel(/latitude/i)).not.toHaveValue('')

    await page.getByRole('button', { name: /use this location/i }).click()

    await expect(page.getByText('System Time', { exact: true })).toBeVisible()
    await expect(page.getByText(/entered manually/i)).toBeVisible()
  })
})
