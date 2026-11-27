/**
 * Runs once after Playwright's webServer reports the Expo server is up.
 *
 * The server answers with HTML before Metro has compiled the JavaScript bundle,
 * and the first compile can take minutes. This step requests the bundle once so
 * that (1) every test starts against a compiled app instead of racing the first
 * build, and (2) a bundling error, such as an unresolved import, fails the run
 * immediately with Metro's own message instead of as many timeouts.
 *
 * Accessibility scans live in accessibility.spec.js, where they have assertions.
 */
const BUNDLE_TIMEOUT_MS = 5 * 60 * 1000;

async function globalSetup(config) {
  const baseURL = config.projects[0]?.use?.baseURL;
  if (!baseURL) throw new Error('baseURL must be set in playwright.config.ts');

  const htmlResponse = await fetch(baseURL);
  if (!htmlResponse.ok) {
    throw new Error(`Expo web server at ${baseURL} returned HTTP ${htmlResponse.status}`);
  }
  const html = await htmlResponse.text();
  const bundlePath = html.match(/<script[^>]+src="([^"]+\.bundle[^"]*)"/)?.[1];
  if (!bundlePath) {
    throw new Error(`Could not find the JavaScript bundle <script> tag in ${baseURL}`);
  }

  const started = Date.now();
  const bundleResponse = await fetch(new URL(bundlePath, baseURL), {
    signal: AbortSignal.timeout(BUNDLE_TIMEOUT_MS),
  });
  const body = await bundleResponse.text();
  if (!bundleResponse.ok) {
    throw new Error(
      `Metro failed to build the web bundle (HTTP ${bundleResponse.status}):\n${body.slice(0, 2000)}`
    );
  }
  console.log(`Web bundle ready in ${Math.round((Date.now() - started) / 1000)}s (${body.length} bytes).`);
}

export default globalSetup;
