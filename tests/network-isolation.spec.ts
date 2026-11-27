import http from 'http';
import type { AddressInfo } from 'net';
import { test, expect } from './fixtures/base';

/**
 * Guards the test setup itself: browser tests must never reach real services.
 * If tests/fixtures/base.ts stops blocking outbound requests, these fail.
 */
test.describe('Test isolation', () => {
  // A stand-in "outside" service: a different origin that allows any page to call
  // it (open CORS). Without the block, the page's fetch to it would succeed, so a
  // failed fetch can only mean the request was blocked. No real service is contacted.
  let outsideServer: http.Server;
  let outsideURL: string;

  test.beforeAll(async () => {
    outsideServer = http.createServer((_req, res) => {
      res.writeHead(200, { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'text/plain' });
      res.end('outside');
    });
    await new Promise<void>((resolve) => outsideServer.listen(0, '127.0.0.1', resolve));
    outsideURL = `http://127.0.0.1:${(outsideServer.address() as AddressInfo).port}/`;
  });

  test.afterAll(async () => {
    await new Promise<void>((resolve) => outsideServer.close(() => resolve()));
  });

  test('requests that leave the local test server are blocked', async ({ page, request }) => {
    // Control: the outside server works when called directly, outside the browser.
    expect(await (await request.get(outsideURL)).text()).toBe('outside');

    await page.goto('/');
    await expect(page.getByText('Sign In', { exact: true }).first()).toBeVisible();

    const outcome = await page.evaluate(async (url) => {
      try {
        return await (await fetch(url)).text();
      } catch {
        return 'blocked';
      }
    }, outsideURL);
    expect(outcome).toBe('blocked');
  });

  test('the local test server is still reachable', async ({ page }) => {
    const response = await page.goto('/');
    expect(response?.ok()).toBe(true);
  });

  test('the app is running with the fake test AWS configuration', async ({ page }) => {
    const bundleUrls: string[] = [];
    page.on('request', (request) => {
      if (request.url().includes('.bundle')) bundleUrls.push(request.url());
    });
    await page.goto('/');
    await expect(page.getByText('Sign In', { exact: true }).first()).toBeVisible();
    expect(bundleUrls.length).toBeGreaterThan(0);

    const bundle = await (await page.request.get(bundleUrls[0])).text();
    expect(bundle).toContain('us-east-1_E2EFAKE00');
  });
});
