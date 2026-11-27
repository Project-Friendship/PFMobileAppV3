import { test as base, expect } from '@playwright/test';

/**
 * Base fixture for every browser test.
 *
 * - Each test gets a fresh, signed-out browser context (Playwright's default; no
 *   storageState is loaded), so tests never depend on a developer's session.
 * - `blockExternalNetwork` runs automatically and aborts HTTP(S) requests made by
 *   the browser context to any host other than the local test server. The app talks
 *   to Cognito and an API Gateway endpoint, and community partner logos load from
 *   third-party hosts; blocking them keeps runs deterministic and keeps the app's
 *   HTTP calls away from live records. It uses context.route, which does not
 *   intercept WebSocket connections or the Node-side `request` fixture.
 *   Blocked origins are attached to the test as an annotation for debugging.
 * - `pageErrors` collects uncaught exceptions thrown by the page.
 */
type Fixtures = {
  blockExternalNetwork: void;
  pageErrors: Error[];
};

export const test = base.extend<Fixtures>({
  blockExternalNetwork: [
    async ({ context, baseURL }, use, testInfo) => {
      if (!baseURL) throw new Error('baseURL must be set in playwright.config.ts');
      const allowedHost = new URL(baseURL).host;
      const blockedOrigins = new Set<string>();

      await context.route('**/*', (route) => {
        const url = new URL(route.request().url());
        if (url.host === allowedHost) return route.continue();
        blockedOrigins.add(url.origin);
        return route.abort('blockedbyclient');
      });

      await use();

      if (blockedOrigins.size > 0) {
        testInfo.annotations.push({
          type: 'blocked-external-requests',
          description: [...blockedOrigins].sort().join(', '),
        });
      }
    },
    { auto: true },
  ],

  pageErrors: async ({ page }, use) => {
    const errors: Error[] = [];
    page.on('pageerror', (error) => errors.push(error));
    await use(errors);
  },
});

export { expect };
