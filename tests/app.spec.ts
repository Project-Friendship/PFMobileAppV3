// tests/app.spec.ts
import { test, expect } from './fixtures/base';
import { appRoutes } from './routes';

// Routes are case-sensitive: the Home screen lives at /Home. The old suite also
// visited lowercase /home, but that URL shows "Unmatched Route" and the old test
// only checked the page title, so it never verified a real screen.
const pages = appRoutes;

test.describe('Page Load Tests', () => {
  for (const pageInfo of pages) {
    test(`Should load ${pageInfo.label} page`, async ({ page, pageErrors }) => {
      const response = await page.goto(pageInfo.path);
      expect(response?.ok(), `HTTP status for ${pageInfo.path}`).toBe(true);
      await expect(page).toHaveTitle('my_amplify_app');

      // The screen rendered its own content, not a blank page or a router error.
      await expect(page.getByText(pageInfo.expectedText, { exact: true }).first()).toBeVisible();
      await expect(page.getByText('Unmatched Route')).toHaveCount(0);

      expect(pageErrors.map((e) => e.message), 'uncaught page errors').toEqual([]);
    });
  }
});
