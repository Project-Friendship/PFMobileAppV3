import { test, expect } from './accessibilityFixture';
import { appRoutes } from './routes';

test.describe('Accessibility tests', () => {
  for (const route of appRoutes) {
    test(`${route.label} should have no accessibility violations`, async ({ page, checkAccessibility }) => {
      await page.goto(route.path);
      // Scan only after the screen has rendered; scanning the empty pre-render page
      // would pass without checking anything.
      await expect(page.getByText(route.expectedText, { exact: true }).first()).toBeVisible();
      await checkAccessibility(route.label);
    });
  }
});
