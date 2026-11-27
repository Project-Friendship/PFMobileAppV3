module.exports = {
  preset: 'jest-expo',
  // No testEnvironment override: jest-expo supplies React Native's own environment
  // (react-native/jest/react-native-env.js). Overriding it with 'jsdom' removed
  // setImmediate, which React Native's InteractionManager calls, so Community's
  // list tests failed intermittently with "ReferenceError: setImmediate is not defined".
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-native/.*)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@sentry/react-native|native-base|react-native-svg)'
  ],
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
    '\\.(jpg|jpeg|png|gif|webp|svg)$': '<rootDir>/__mocks__/fileMock.js'
  },
  // Jest owns *.test.* files only. Playwright owns tests/ (*.spec.*), its fixtures,
  // and the reports and artifacts it writes.
  testMatch: ['**/?(*.)test.[jt]s?(x)'],
  testPathIgnorePatterns: [
    '/node_modules/',
    '<rootDir>/tests/',
    '<rootDir>/test-results/',
    '<rootDir>/playwright-report/',
    '<rootDir>/blob-report/',
    '<rootDir>/playwright/',
    '<rootDir>/coverage/',
    '<rootDir>/android/',
    '<rootDir>/ios/',
    '<rootDir>/.expo/',
  ],
  collectCoverageFrom: [
    'app/**/*.{ts,tsx}',
    '!app/**/*.d.ts',
    '!app/**/*.test.{ts,tsx}',
    '!app/**/*.spec.{ts,tsx}'
  ],
  // CI settings
  ci: true,
  maxWorkers: process.env.CI ? 2 : '50%',
  coverageReporters: ['json', 'lcov', 'text', 'clover'],
};