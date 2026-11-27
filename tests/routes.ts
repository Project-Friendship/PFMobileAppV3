/**
 * Routes covered by the browser tests, with text each one must show to a
 * signed-out visitor. Waiting for this text proves the app rendered the right
 * screen (not a blank page, a bundling error, or an "Unmatched Route" page)
 * before assertions or accessibility scans run.
 */
export type AppRoute = {
  path: string;
  label: string;
  expectedText: string;
};

export const appRoutes: AppRoute[] = [
  // Signed out, the root route shows the Amplify sign-in form.
  { path: '/', label: 'login', expectedText: 'Sign In' },
  // No session exists in a fresh browser context, so Home reports no user.
  { path: '/Home', label: 'Home', expectedText: 'User not found' },
  { path: '/events', label: 'events', expectedText: 'My Events' },
  { path: '/community', label: 'community', expectedText: 'Activities and Community Partners' },
  { path: '/alert', label: 'alert', expectedText: 'Alerts' },
  { path: '/relationships', label: 'relationships', expectedText: 'Relationships' },
];
