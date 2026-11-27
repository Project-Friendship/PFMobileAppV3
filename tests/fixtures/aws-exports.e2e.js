// Placeholder Amplify configuration for Playwright browser tests ONLY.
//
// The real aws-exports.js is git-ignored and is not available in CI. When the
// Playwright web server starts Metro with PF_E2E_FAKE_AWS_CONFIG=1, metro.config.js
// resolves `aws-exports` to this file instead, so no real configuration is needed.
//
// Every identifier below is deliberately fake and points at no real AWS resource.
// The browser tests also block all requests that leave the local test server
// (see tests/fixtures/base.ts), so nothing can reach AWS even if these were used.
const awsmobile = {
  aws_project_region: 'us-east-1',
  aws_cognito_region: 'us-east-1',
  aws_user_pools_id: 'us-east-1_E2EFAKE00',
  aws_user_pools_web_client_id: 'e2efakeclientid000000000000',
  aws_cognito_username_attributes: ['EMAIL'],
  aws_cognito_signup_attributes: ['EMAIL'],
  aws_cognito_mfa_configuration: 'OFF',
  aws_cognito_mfa_types: ['SMS'],
  aws_cognito_password_protection_settings: {
    passwordPolicyMinLength: 8,
    passwordPolicyCharacters: [],
  },
  aws_cognito_verification_mechanisms: ['EMAIL'],
};

export default awsmobile;
