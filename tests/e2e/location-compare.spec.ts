import { expect, test } from '@playwright/test'

// Covers the Compare tab: two independent map pickers, each with its own
// live Zero Hour Time, plus a summary of which is further along. Like
// tests/e2e/location-search.spec.ts, Nominatim is always intercepted;
// OpenFreeMap (tests/e2e/location-map.spec.ts) is embedded for real.

const NOMINATIM_ROUTE = '**/nominatim.openstreetmap.org/search**'

test.describe('Compare tab', () => {
  test('picking a location on each map shows both Zero Hour times and a summary', async ({
    page,
    context,
  }) => {
    await context.clearPermissions()
    await page.goto('/')

    await page.getByRole('tab', { name: 'Compare' }).click()

    const mapA = page.getByRole('application', { name: /location a map/i })
    const mapB = page.getByRole('application', { name: /location b map/i })
    await expect(mapA).toBeVisible()
    await expect(mapB).toBeVisible()

    const canvasA = mapA.locator('canvas.maplibregl-canvas')
    const canvasB = mapB.locator('canvas.maplibregl-canvas')
    await expect(canvasA).toBeVisible()
    await expect(canvasB).toBeVisible()

    await canvasA.scrollIntoViewIfNeeded()
    const boxA = await canvasA.boundingBox()
    if (!boxA) {
      throw new Error('map canvas has no bounding box')
    }
    await page.mouse.click(boxA.x + boxA.width / 2, boxA.y + boxA.height / 2)
    await expect(page.getByText('Location A Zero Hour Time')).toBeVisible()

    // Location B starts below the mobile viewport, and the clock that just
    // appeared under Location A pushes it further down — scroll it into
    // view and re-measure before clicking.
    await canvasB.scrollIntoViewIfNeeded()
    const boxB = await canvasB.boundingBox()
    if (!boxB) {
      throw new Error('map canvas has no bounding box')
    }
    await page.mouse.click(boxB.x + boxB.width / 4, boxB.y + boxB.height / 2)
    await expect(page.getByText('Location B Zero Hour Time')).toBeVisible()
    await expect(page.getByRole('status').last()).toBeVisible()
  })

  test('a place searched on one map does not affect the other', async ({ page, context }) => {
    await context.clearPermissions()
    await page.route(NOMINATIM_ROUTE, (route) =>
      route.fulfill({
        json: [{ place_id: 1, display_name: 'Warsaw, Poland', lat: '52.2297', lon: '21.0122' }],
      }),
    )
    await page.goto('/')

    await page.getByRole('tab', { name: 'Compare' }).click()

    await page.getByLabel('Search for a place', { exact: true }).first().fill('Warsaw')
    await page.getByRole('button', { name: 'Warsaw, Poland' }).click()

    await expect(page.getByText('Location A Zero Hour Time')).toBeVisible()
    await expect(page.getByText('Pick a location above to compare.')).toBeVisible()
  })
})
