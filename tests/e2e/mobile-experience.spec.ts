import { expect, test } from '@playwright/test'

// Maps to define/test-scenarios/mobile-experience.feature (US-007)
// The project config already runs this suite on a Pixel 7 viewport/UA.

test.describe('Mobile-first experience', () => {
  test('the page never scrolls horizontally at a phone viewport width', async ({
    page,
    context,
  }) => {
    await context.clearPermissions() // land on the manual-entry screen (has the most content)
    await page.goto('/')

    const { scrollWidth, clientWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }))

    expect(scrollWidth).toBeLessThanOrEqual(clientWidth)
  })

  test('form and buttons meet a minimum touch target size', async ({ page, context }) => {
    await context.clearPermissions()
    await page.goto('/')

    const latitudeInput = page.getByLabel(/latitude/i)
    const submitButton = page.getByRole('button', { name: /use this location/i })

    for (const locator of [latitudeInput, submitButton]) {
      const box = await locator.boundingBox()
      expect(box).not.toBeNull()
      expect(box!.height).toBeGreaterThanOrEqual(44)
    }
  })
})
