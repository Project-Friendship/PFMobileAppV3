const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Exclude test files from the bundle
config.resolver.blockList = [
  /.*\.test\.(js|jsx|ts|tsx)$/,
  /.*\.spec\.(js|jsx|ts|tsx)$/,
  /__tests__\/.*/
];

// Browser tests only: the Playwright web server sets PF_E2E_FAKE_AWS_CONFIG=1 so the
// git-ignored aws-exports.js is replaced by a fake test configuration. Normal
// `expo start` runs never set this and keep using the real file.
if (process.env.PF_E2E_FAKE_AWS_CONFIG === '1') {
  const fakeAwsExports = path.resolve(__dirname, 'tests/fixtures/aws-exports.e2e.js');
  const upstreamResolveRequest = config.resolver.resolveRequest;
  config.resolver.resolveRequest = (context, moduleName, platform) => {
    if (/(^|[\\/])aws-exports(\.js)?$/.test(moduleName)) {
      return { type: 'sourceFile', filePath: fakeAwsExports };
    }
    return (upstreamResolveRequest || context.resolveRequest)(context, moduleName, platform);
  };
}

module.exports = config;