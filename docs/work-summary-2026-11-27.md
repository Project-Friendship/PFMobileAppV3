# Work summary: 2026-11-27

Branch: `design-system-improvements` (starting commit `cef06ab`). Today's work was committed locally in 5 commits (section 7). Nothing was pushed.

> **Update 2026-11-30:** the 5 commits have since been pushed, and some findings below were corrected. See section 9.

## 1. Issue ownership and requirements reviewed

| Issue | Title | Assignee | Activity | Action today |
|---|---|---|---|---|
| #20 | General notes/bugs | VictoryMa8 (author, self-assigned 2025-09-22) | No comments, linked PRs, branches or commits | Assignment left as is. The overlap was reported before any #20 code changed. The owner approved fixing items 1 and 4 with the assignee unchanged. |
| #21 | Install Playwright into application | Saltze1 (author, self-assigned 2025-09-22) | Referenced once by Saltze1 (2025-09-24); no comments | Already assigned to Saltze1, so no change |

No GitHub writes were made: no assignment changes, comments, labels, milestones, pushes or PRs.

**#21 acceptance criteria:** install and configure Playwright; at least one working example test; tests run against the local dev server; npm/yarn script; README documents how to run tests.
Additional checks requested for today: separate Jest/Playwright discovery, usable scripts, server startup and cleanup, CI configuration, isolation from live services.

**#20 items:** see section 3.

## 2. Work already present before today

Uncommitted working-tree changes dated 2026-11-17 and 2026-11-18. Today they were reviewed and kept, not rewritten.

**Jest/Playwright separation (#21)**
- `jest.config.js`: `testMatch` limited to `*.test.*`, and `tests/`, reports and native folders ignored. The `jsdom` override was removed because it caused intermittent `setImmediate` failures.
- `playwright.config.ts`: `*.spec.*` only. The tests start a dedicated Expo web server on port 8099 (`--offline`) with `baseURL`, timeouts and a non-blocking HTML reporter. An existing server is reused only with `E2E_REUSE_SERVER=1`.
- `metro.config.js` + `tests/fixtures/aws-exports.e2e.js`: when `PF_E2E_FAKE_AWS_CONFIG=1`, `aws-exports` resolves to a fake config, so no real AWS config is needed.
- `tests/fixtures/base.ts`: aborts browser HTTP(S) requests to hosts other than the local test server and collects page errors. Section 6 covers what this does and doesn't block.
- `tests/network-isolation.spec.ts` (new): checks that the network block and fake config are in effect.
- `tests/routes.ts` (new): shared route list, with text that must be visible on each route.
- `tests/app.spec.ts`, `tests/accessibility.spec.js`, `tests/accessibilityFixture.js`: wait for real screen content and check HTTP status, "Unmatched Route" and page errors. Report names include the browser name.
- `tests/mock api-tests.spec.ts`: uses a local stub server instead of the public reqres.in service.
- `tests/global-setup.js`: warms the Metro bundle once and fails fast on bundling errors. The old untested accessibility scans moved into the spec.
- `package.json` / `package-lock.json`: the duplicate `"test"` script was removed. Added `test:unit`, `test:unit:ci`, `test:e2e`, `test:e2e:ci`, `test:e2e:install`, `test:e2e:report` and `typecheck`. `@axe-core/playwright` moved to devDependencies, and `axe-html-reporter` was added (it was imported but missing).
- `.github/workflows/ci.yml`, `.github/workflows/playwright.yml`: use the new scripts, run Node 20, and upload accessibility reports.
- `readme.md`, `tests/testsreadme.md`: testing instructions.

**Frontend (design-system follow-up)**
- `app/(tabs)/Home.tsx`, `app/(tabs)/events.tsx`, `components/ui/SectionHeader.tsx`: moved to theme tokens and contrast fixes. Events now shows "My Events" instead of "My Events - undefined", and the "View all" threshold changed from >3 to >2.
- `app/(tabs)/_layout.tsx`: web-only `role="tab"` tab buttons and accessible tab labels (fixes axe `aria-required-children`).

## 3. Issue #20: item-by-item results

| # | Item | Type | Status | Evidence |
|---|---|---|---|---|
| 1 | Maroon text on orange/yellow page; gray text on blue | Bug | **Reproduced (gray on blue) → fixed today.** The maroon-on-orange part was **not reproduced** in the current code. | The axe scan found Community subtitle `#666` on `#00aae9` = 2.16:1. It also flagged orange tag text `#ec8c1e` on `#f4f4f4` = 2.29:1 and the Relationships header, white on `#00aae9` = 2.64:1. No screen now has an orange/yellow background. Maroon `#bc1d29` tag text on `#f4f4f4` = 5.71:1, which passes. |
| 2 | Login/sign-up lands on a page that isn't Home | Bug | **Fixed in code (commit 272ad17); unverified end to end** | `app/index.tsx` renders `<Redirect href="/(tabs)/Home" />` once authenticated. A real sign-in needs live Cognito, which the tests deliberately block. |
| 3 | "Skip to home" dev link on Index | Bug | **Verified fixed** | The commented-out link was removed in 272ad17. There is no "skip" link in `app/`, and the sign-in page renders in all 3 browsers. |
| 4 | Partner logo has no fallback (`source.uri should not be an empty string`) | Bug | **Reproduced (data + source) → fixed today** | All 40 entries in `assets/communitypartners.json` have `logo: ""`. React Native's `Image.ios.js` / `Image.android.js` emit that warning for an empty URI. Native was not run here; on web the logo was a blank box. |
| 5 | No logout button | Bug | **Verified fixed** | Home has a Sign Out button (`signOut()` then `router.replace('/')`), covered by 2 Jest tests with Amplify mocked. Live Cognito sign-out is unverified. |
| 6 | Each component has its own stylesheet | Observation | n/a | Still true. A shared `constants/theme.ts` now exists, and several screens use it. |
| 7 | Uses Expo Router `Tabs` | Observation | n/a | Still true (`app/(tabs)/_layout.tsx`) |
| 8 | Backend directory / `backend.ts` with Amplify | Observation | n/a | Still true (`amplify/backend.ts` defines `auth` and `data`). No backend changes were made. |

Related findings outside the issue's items, reported but not fixed:
- Events: the category tag in `components/events/EventCard.tsx` uses `#007BFF` on white = 3.97:1, which fails AA. Several other `#007BFF` uses remain in `events.tsx`.
- Sign-in page: the logo image fails axe `role-img-alt` on web, because `accessibilityLabel` does not become alt text. It is on the auth screen, so it was left alone.
- Signed-out visitors to `/Home` see "User not found" instead of a redirect to sign-in. Fixing that would change the auth flow.

## 4. Changes made today

| File | Change | Issue |
|---|---|---|
| `app/(tabs)/community.tsx` | New `PartnerLogo` shows a placeholder icon when the logo is empty or fails to load, so no `<Image>` gets an empty URI. Subtitle color → `text.onBlue` (6.6:1). Descriptive tag color → `text.accentOrange` (5.4:1). | #20 items 4, 1 |
| `app/(tabs)/relationships.tsx` | Header text and icon → `text.onBlue` (6.6:1) | #20 item 1 |
| `constants/theme.ts` | Added `text.accentOrange` (`#9c4f00`), a readable orange for text | #20 item 1 |
| `app/(tabs)/community.test.tsx` | The "Art Studio" fixture logo is now empty, like the real data. Added 2 tests: placeholder for a missing logo, and placeholder after a load error. | #20 item 4 |
| `.gitignore` | Ignore `/coverage/` (generated by `npm run test:unit:ci`) | #21 |
| `tests/testsreadme.md` | Removed trailing whitespace on 2 lines so `git diff --check` passes. Narrowed the base-fixture description to what it actually blocks. | #21 |
| `readme.md`, `tests/fixtures/base.ts` | Wording only: the network-isolation claims now match what is blocked (section 6). Comment change in `base.ts`; no code change. | #21 |
| `docs/work-summary-2026-11-27.md` | This file | — |

No tests were skipped, no assertions weakened, no accessibility rules disabled and no dependencies upgraded.

## 5. Validation (local, Windows 11, Node v22.19.0, Playwright 1.55.1)

| Command | Result |
|---|---|
| `npx jest --listTests` | 2 files, `app/(tabs)/*.test.tsx` only |
| `npx playwright test --list` | 57 tests in 4 files (19 per browser × chromium/firefox/webkit), `tests/*.spec.*` only |
| `npm run typecheck` (`tsc --noEmit`) | 0 errors (before and after today's changes) |
| `npm test` (before changes) | 2 suites, 23/23 passed |
| `npm test` (after changes) | 2 suites, 25/25 passed |
| `npm run test:unit:ci -- --coverageDirectory=<temp dir>` | 2 suites, 25/25 passed. Coverage went to a temporary folder so the tracked `coverage/` files were not rewritten. |
| `npx playwright test` (before changes) | 57/57 passed (1.9 min) |
| `npm run test:e2e:ci` (after changes) | 57/57 passed (1.5 min), exit 0 |
| Port 8099 after each run | No listener. Playwright stopped its server. |
| `git diff --check` | Clean |

Latest results after the final code change (source edits finished at 16:25; the browser run finished at 16:28). Only documentation and comments changed afterwards, so nothing was rerun:
- **Jest:** 2 suites, 25/25 passed
- **TypeScript:** 0 errors
- **Playwright:** 57/57 passed

The new logo tests in `app/(tabs)/community.test.tsx` cover two cases:
- **Empty URL:** with the fixture's `logo: ''`, there are 2 images, 1 placeholder, and no `<Image>` with an empty `uri`.
- **Load failure:** firing `error` on a rendered logo swaps it for the placeholder (1 image, 2 placeholders).

A whitespace-only logo is handled by `.trim()` in the code but has no test of its own.

**57 passing browser tests do not mean every accessibility check passes.** `tests/accessibilityFixture.js` fails a test only for `critical` axe violations. Violations rated `serious`, including color contrast and missing alt text, are logged and written to the reports, but the test still passes.

Axe results (logged, non-failing):
- Before today, 4 pages had serious violations in each browser: community (color-contrast), events (color-contrast), relationships (color-contrast) and login (role-img-alt).
- After today, community and relationships have **no AA color-contrast violations**. Only the AAA rule `color-contrast-enhanced` remains on those two pages.
- **Still failing, in all 3 browsers (serious, not fixed today):**
  - **Events, color-contrast (WCAG AA):** the category tag text ("Sports") in `components/events/EventCard.tsx` is `#007bff` on `#ffffff` = 3.97:1; AA needs 4.5:1.
  - **Sign-in page, role-img-alt:** on web, the Project Friendship logo in `app/index.tsx` renders as `role="img"` with no alternative text.

**GitHub CI:** not run for any of this work. The changes are uncommitted and unpushed. The most recent GitHub runs all **failed** before the repair: CI Pipeline and Playwright Tests on `cicd-playwright-integration` (2026-10-14), and Playwright Tests on PR #25 (2026-11-05). Today's results are local only.

## 6. Remaining failures, blockers and manual checks

**#21 is not ready to close yet.** All five acceptance criteria are met locally, but:
- **GitHub CI is unverified.** Neither workflow has run on these changes. CI uses Node 20 and Ubuntu; locally it was Node 22 and Windows.
- **Duplicate Playwright runs.** `ci.yml` (job `playwright-tests`) and `playwright.yml` both run the full browser suite on pushes to `main` and `cicd-playwright-integration`. That doubles CI time. The team should decide which workflow to keep.
- **Workflow triggers.** Neither workflow runs on pushes to `develop` or `design-system-improvements`. `ci.yml` runs on PRs to `main`/`develop`; `playwright.yml` on PRs to `main`/`master`/`cicd-playwright-integration`.
- **Accessibility gate.** `tests/accessibilityFixture.js` fails only on `critical` violations. That was already the behavior and was not changed. Serious issues such as the Events contrast and sign-in logo findings above are logged but do not fail the run.
- **Network isolation scope.** `tests/fixtures/base.ts` uses Playwright `context.route('**/*')`.
  - **Covered:** HTTP(S) requests made by pages in the browser context (fetch/XHR, images, scripts, styles) to any host other than the local test server are aborted.
  - **Verified:** one cross-origin `fetch` from the page to a local "outside" server was blocked in Chromium, Firefox and WebKit (`tests/network-isolation.spec.ts`). The app also ran with the fake AWS config.
  - **Not intercepted:** WebSocket connections. No WebSocket, EventSource or service-worker code was found in `app/` or `components/`, but this was not tested.
  - **Not intercepted:** Playwright's Node-side `request` fixture. It is used only to call local stub servers: `tests/mock api-tests.spec.ts`, which imports plain `@playwright/test` and opens no app page, and the control call in `network-isolation.spec.ts`.
  - **Not monitored:** the Expo/Metro server process and `tests/global-setup.js`. The server runs with `--offline`, and global setup fetches only the local server.
  - **Not covered:** `npm ci` and `playwright install` in CI need the network, as expected.
  - So the tests keep the app's browser HTTP calls away from live services, but not every possible transport is blocked.
- **`amplify/team-provider-info.json` (committed 2025-01-26, unchanged today).** It was checked without printing any values. It has one environment, with only CloudFormation deployment metadata:
  - 2 IAM role ARNs, which include the AWS account ID
  - 2 role names
  - region
  - stack name and stack ARN
  - deployment bucket name
  - Amplify app ID

  There are no access keys, secret keys, passwords, tokens or private keys, and no field with a secret-type name. These are resource identifiers, not credentials. Amplify CLI projects normally commit this file, though the account ID is visible to anyone with repo access.
- **Tracked generated reports (resolved).** `coverage/` (23 files, added in 284a600) was tracked. Commit `60184c5` ignores `/coverage/` and untracks those files; they remain on disk.
- **Tracked config.** `amplify/team-provider-info.json` was already tracked and is unchanged today. Someone should confirm it holds nothing private.

**#20 blockers and manual checks:**
- Item 2 and live sign-out need a real Cognito sign-in. The real `aws-exports.js` and a test account are needed; neither was used.
- Item 4: the native warning should be confirmed gone on an iOS or Android build. No native build was run.
- Real partner logos need image URLs or files. That is a content task.
- Check the new colors visually on device: Community subtitle and tags, Relationships header.

## 7. Local commits (not pushed)

Generated output is excluded from every group: `coverage/`, `test-results/`, `playwright-report/`, `.expo/`. So are private config files: `aws-exports.js`, `app/aws-exports.js`. Commits 1 and 2 hold work from before today. Commits 2, 3 and 4 also contain today's changes, as marked.

1. `ba4a328` `Apply theme tokens to Home and Events; add web tab roles` (before today). Committed first because the browser tests rely on the tab-role change.
   - `app/(tabs)/Home.tsx`
   - `app/(tabs)/_layout.tsx`
   - `app/(tabs)/events.tsx`
   - `components/ui/SectionHeader.tsx`
2. `74a21bc` `Separate Jest and Playwright suites and isolate browser tests (#21)`. Mostly before today, plus today's wording fixes in `readme.md`, `tests/testsreadme.md` and `tests/fixtures/base.ts`.
   - `.github/workflows/ci.yml`
   - `.github/workflows/playwright.yml`
   - `jest.config.js`, `playwright.config.ts`, `metro.config.js`
   - `package.json`, `package-lock.json`
   - `readme.md`, `tests/testsreadme.md`
   - `tests/accessibility.spec.js`, `tests/accessibilityFixture.js`, `tests/app.spec.ts`
   - `tests/global-setup.js`, `tests/mock api-tests.spec.ts`
   - `tests/network-isolation.spec.ts`, `tests/routes.ts` (new)
   - `tests/fixtures/base.ts`, `tests/fixtures/aws-exports.e2e.js` (new; placeholder values only)
3. `60184c5` `Stop tracking generated Jest coverage output` (today)
   - `.gitignore`
   - `git rm -r --cached coverage`. This removes 23 tracked files from the index and leaves them on disk (done in this commit).
4. `2be96c8` `Fix partner logo fallback and header/tag contrast (#20)` (today)
   - `app/(tabs)/community.tsx`
   - `app/(tabs)/community.test.tsx`
   - `app/(tabs)/relationships.tsx`
   - `constants/theme.ts`
5. `Add 2026-11-27 work summary` (today; the commit that adds this file)
   - `docs/work-summary-2026-11-27.md`

## 8. Plain-language summary

I checked the two GitHub tickets I'm working on. The Playwright ticket (#21) was mostly done already from last week. Today I confirmed that unit tests and browser tests run separately and that every test passes on my computer. The browser tests start and stop their own copy of the app with a fake AWS setup, and they block the app's web requests to real services. All 57 browser tests pass, but the accessibility scan still reports two problems that don't fail the tests: a hard-to-read blue tag on Events and a logo without alt text on the sign-in page. I also stopped the test coverage report from being saved into git. The ticket can't be closed until the tests pass on GitHub's own servers, which happens after a push.

The notes ticket (#20) belongs to Victor, so I asked before changing anything. Of its 8 notes, 3 are just observations. Two bugs were already fixed: the "skip to home" link is gone and there is a Sign Out button. One fix is in the code but needs a real login to confirm: landing on Home after login. I fixed the other two bugs today: hard-to-read text on the Community and Relationships pages, and partner logos, which now show a placeholder icon instead of an error when the image is missing.

## 9. Follow-up: 2026-11-30

Sections 1–8 are the record from 2026-11-27 and are unchanged. This section corrects and updates them.

**Commits pushed.** All 5 commits in section 7 (`ba4a328`, `74a21bc`, `60184c5`, `2be96c8`, `3f5269a`) are on `origin/design-system-improvements`. After `git fetch` on 2026-11-30, the local and remote branches were identical (0 ahead, 0 behind).

**Events "Sports" tag contrast: fixed and pushed in `fa7f96a`.**
- `components/events/EventCard.tsx` changed the category tag text from `#007BFF` (3.97:1 on the white card) to the theme's `text.link` (`#7030a0`, 8.01:1).
- The axe reports list the "Sports" tag as passing `color-contrast` and `color-contrast-enhanced` in Chromium, Firefox and WebKit.
- An unused `eventCategory` style in `app/(tabs)/events.tsx` still holds `#007BFF`. Nothing renders it.

**Sign-in `role-img-alt`: corrected attribution.** Section 5 said this was the Project Friendship logo. That was wrong.
- The logo already has an accessible name on web: `aria-label="Project Friendship"` on its wrapper and `alt="Project Friendship"` on the image. It is informative (the only branding on the screen), so it was left unchanged.
- The flagged `role="img"` element is the 16×16 show/hide password icon inside the "Show password" button. It is rendered by `@aws-amplify/ui-react-native` (`Icon`, used by `PasswordField`), which gives icons an image role and no label.
- The button itself is labelled "Show password", so screen readers still announce its purpose.
- Fixing the icon would mean patching the dependency or replacing the Amplify sign-in form. Neither was done. The finding remains in the reports and is not suppressed.

**Local results on 2026-11-30, with the EventCard fix:**
- `npm run typecheck`: 0 errors
- `npx jest`: 2 suites, 25/25 passed
- `npx playwright test`: 57/57 passed

In a clean checkout without `aws-exports.js` (as on CI), TypeScript also had 0 errors and Jest passed 25/25.

**Remaining axe findings** (serious; the browser suite fails only on critical):
- Sign-in: `role-img-alt` on the Amplify password icon (above)
- AAA only (`color-contrast-enhanced`; all of these pass AA): Community (16 elements, 5.4–6.6:1), Relationships (8, 6.35–6.54:1) and Events (2, 6.13:1)
- No page has an AA `color-contrast` violation.

**Workflow changes (pushed in `c2c2d8e`):**
- `ci.yml` (CI Pipeline) now runs TypeScript (`npm run typecheck`) and Jest. Its duplicate `playwright-tests` job was removed.
- `playwright.yml` (Playwright Tests) is now the only workflow that runs the browser suite. It still uploads the Playwright and accessibility reports.
- Both workflows now also run on pushes to `design-system-improvements`. All existing branch triggers are kept.
- `playwright.yml` gained the branches that only `ci.yml`'s browser job covered before (pushes to `develop` and `more_tests_cicd`, and PRs to `develop`), so no branch lost browser coverage.
- The browser tests still use the fake AWS configuration and the same network isolation. Neither was changed.

**Pushed on 2026-11-30.** Two commits were pushed as a fast-forward (`3f5269a..c2c2d8e`), without force:
- `fa7f96a` Improve event category text contrast
- `c2c2d8e` Enable branch CI and consolidate browser testing

**First GitHub CI results for this branch (commit `c2c2d8e`).** Each workflow ran once on the push, so there was no duplicate browser run.
- **CI Pipeline: success** ([run 46440851123](https://github.com/Project-Friendship/PFMobileAppV3/actions/runs/46440851123)). TypeScript passed and Jest passed 2 suites, 25/25, on Node 20 with no `aws-exports.js`.
- **Playwright Tests: failure before any test ran** ([run 46440850930](https://github.com/Project-Friendship/PFMobileAppV3/actions/runs/46440850930)).
  - The "Install Playwright Browsers" step failed with `Playwright does not support chromium on ubuntu26.04-x64`.
  - `ubuntu-latest` now resolves to Ubuntu 26.04, and the locked Playwright 1.55.1 has no browser builds for it.
  - The failure was not caused by the app or the tests.

**Runner fix.** The Playwright job now runs on `ubuntu-24.04` instead of `ubuntu-latest`. Both requirements were checked first:
- GitHub's runner-images README lists `ubuntu-24.04` as an available x64 label, and its images are still being released.
- Playwright 1.55.1's `hostPlatform.js` treats Ubuntu 24.04 as officially supported, and its registry has 24.04 builds of Chromium, Firefox and WebKit.

No dependencies or test assertions changed. CI Pipeline stays on `ubuntu-latest`, which works for it. The 57 browser tests have not yet run on GitHub; the result is in the Playwright Tests run for the commit that adds this paragraph.
