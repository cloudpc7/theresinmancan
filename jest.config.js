export default {
  testEnvironment: 'jsdom',
  roots: ['<rootDir>/src'],
  // More workers than this slow each other down while starting.
  maxWorkers: 4,
  testMatch: ['**/*.test.js'],
  setupFilesAfterEnv: ['<rootDir>/src/test/setupTests.js'],
  moduleNameMapper: {
    '^@test-utils$': '<rootDir>/src/test/test-utils.js',
    '\\.(webp|png|jpe?g|svg)$': '<rootDir>/src/test/fileMock.js',
  },
  // React Router and the packages it uses only ship ES modules, so Babel has to convert them too.
  transform: { '\\.m?jsx?$': 'babel-jest' },
  transformIgnorePatterns: ['/node_modules/(?!(react-router|@remix-run|cookie-es)/)'],
};
