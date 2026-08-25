import { expect, test } from '@playwright/test'

// Covers the Nominatim place-name search inside the location map picker
// (ADR-006). Every test intercepts Nominatim via page.route() — unlike
// OpenFreeMap (tests/e2e/location-map.spec.ts), which is designed for
// unlimited direct embedding, Nominatim's public instance is fair-use
// capped at 1 request/second, so automated E2E runs must never call it
// for real.

const NOMINATIM_ROUTE = '**/nominatim.openstreetmap.org/search**'

test.describe('Location search', () => {
  test('typing a query and selecting a result fills the manual coordinate fields', async ({
    page,
    context,
  }) => {
    await context.clearPermissions()
    await page.route(NOMINATIM_ROUTE, (route) =>
      route.fulfill({
        json: [
          {
            place_id: 12345,
            display_name: 'Warsaw, Masovian Voivodeship, Poland',
            lat: '52.2297',
            lon: '21.0122',
          },
        ],
      }),
    )
    await page.goto('/')

    await page.getByLabel(/search for a place/i).fill('Warsaw')
    await page.getByRole('button', { name: /warsaw, masovian voivodeship/i }).click()

    await expect(page.getByLabel(/latitude/i)).toHaveValue('52.2297')
    await expect(page.getByLabel(/longitude/i)).toHaveValue('21.0122')
  })

  test('shows a no-results message when the search finds nothing', async ({ page, context }) => {
    await context.clearPermissions()
    await page.route(NOMINATIM_ROUTE, (route) => route.fulfill({ json: [] }))
    await page.goto('/')

    await page.getByLabel(/search for a place/i).fill('nowhere at all')

    await expect(page.getByText(/no places found/i)).toBeVisible()
  })

  test('shows an error and leaves the map/manual form usable when the search fails', async ({
    page,
    context,
  }) => {
    await context.clearPermissions()
    await page.route(NOMINATIM_ROUTE, (route) => route.fulfill({ status: 500 }))
    await page.goto('/')

    await page.getByLabel(/search for a place/i).fill('Warsaw')

    await expect(page.getByRole('alert').filter({ hasText: /couldn't search/i })).toBeVisible()
    await expect(page.getByLabel(/latitude/i)).toBeVisible()
    await expect(page.getByLabel(/latitude/i)).toBeEditable()
  })

  test('a location picked via search can be submitted like manual entry', async ({
    page,
    context,
  }) => {
    await context.clearPermissions()
    await page.route(NOMINATIM_ROUTE, (route) =>
      route.fulfill({
        json: [{ place_id: 1, display_name: 'Warsaw, Poland', lat: '52.2297', lon: '21.0122' }],
      }),
    )
    await page.goto('/')

    await page.getByLabel(/search for a place/i).fill('Warsaw')
    await page.getByRole('button', { name: /warsaw, poland/i }).click()
    await page.getByRole('button', { name: /use this location/i }).click()

    await expect(page.getByText('System Time', { exact: true })).toBeVisible()
    await expect(page.getByText(/entered manually/i)).toBeVisible()
  })
})
