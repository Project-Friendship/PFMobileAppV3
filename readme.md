# PFMobileAppV3 
Collaborators: Josh Meier, Noah Lee, ...

## Set up instructions
1. Git clone
2. Ask Noah or Josh for the aws-exports.js file - put it in the project root (next to package.json). It is git-ignored; never commit it.
3. npm install
4. npx expo run:ios - to test application

## Testing
The project has two test runners. Each one only picks up its own files.

| Runner | Files | What it tests |
|---|---|---|
| Jest (unit) | `*.test.ts(x)` next to the code, e.g. `app/(tabs)/Home.test.tsx` | Components, with Amplify and the router mocked |
| Playwright (browser) | `tests/*.spec.ts` / `tests/*.spec.js` | The web build in Chromium, Firefox and WebKit, plus axe accessibility scans |

### Unit tests (Jest)
- Run all: `npm test` (same as `npm run test:unit`)
- One file: `npx jest --runTestsByPath "app/(tabs)/Home.test.tsx"`
- CI run with coverage: `npm run test:unit:ci` (`npm run test:ci` still works)
- New unit test: name it `{filename}.test.tsx`

### Browser tests (Playwright)
1. Once per machine (and after upgrading Playwright): `npm run test:e2e:install`
2. Run all: `npm run test:e2e`
3. Open the last HTML report: `npm run test:e2e:report`
4. Interactive mode: `npm run test:ui`

You do not need to start the app first. Playwright starts its own Expo web server on
port 8099, waits until the JavaScript bundle has compiled, and stops the server when
the run ends. It does not use a server you already have running on 8081.

The browser tests never use real accounts or the real AWS configuration:
- The test server swaps `aws-exports.js` for the fake `tests/fixtures/aws-exports.e2e.js`,
  so the tests also run where `aws-exports.js` is missing, such as CI.
- In tests that use `tests/fixtures/base.ts`, HTTP(S) requests from the browser page
  (fetch/XHR, images, scripts) to any host other than the local test server, such as
  Cognito, the API or third-party images, are aborted. WebSocket connections and
  Playwright's Node-side `request` client are not intercepted. The API examples in
  `tests/mock api-tests.spec.ts` call a local stub server only.
- Each test starts in a fresh, signed-out browser.

Accessibility reports are written to `test-results/accessibility-reports/`.

Optional settings: `E2E_PORT=9000` uses another port. `E2E_REUSE_SERVER=1` reuses a server
you started yourself with the same settings, for faster local reruns:
`CI=1 PF_E2E_FAKE_AWS_CONFIG=1 npx expo start --web --port 8099 --offline`

### Type check
`npm run typecheck`

## Other info:
- The amplify app is 'dev'
- The cognito userpool is the one that begins with 'dev...'