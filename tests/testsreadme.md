Accessibility Testing with Playwright + axe-core
This project integrates **axe-core with Playwright** to automatically scan pages for accessibility issues and generate reports.

This setup uses:
- **@axe-core/playwright** → runs accessibility scans in the browser  
- **axe-html-reporter** → generates easy-to-read HTML reports  
- **Playwright fixtures** → reusable accessibility test helper  
- **Global setup** → compiles the web bundle once before tests run and fails fast on bundling errors
- **Base fixture** (`tests/fixtures/base.ts`) → aborts browser HTTP(S) requests to hosts other than the local test server (not WebSockets or the Node-side `request` client)


Getting Started:
1. install dependencies
Make sure you have Node.js (>=18) installed. Then run:
npm install

install playwright browsers using:
npm run test:e2e:install

2. you do NOT need to start the app yourself. Playwright starts its own Expo web
server on http://localhost:8099 with a fake AWS config, waits for it, and stops it
when the run ends (see playwright.config.ts and the main readme).

3. to run playwright tests use:
npm run test:e2e

4. view reports using: 
npm run test:e2e:report
accessibility reports: test-results/accessibility-reports/


5. helpful commands and troubleshooting:
npx playwright test tests/example.spec.ts **Run this and replace example.spec.ts**
npx playwright test --ui **debugs in browser**
npx playwright codegen http://localhost:8081 **interactive way to record a new test (against your own dev server)**
npx playwright test --last-failed **Re-runs failed tests**
rm -rf playwright-report ** 





