/* eslint-disable @typescript-eslint/no-require-imports */
const nextJest = require('next/jest')

const createJestConfig = nextJest({
  // Provide the path to your Next.js app to load next.config.js and .env files in your test environment
  dir: './',
})

// Add any custom config to be passed to Jest
const customJestConfig = {
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  testEnvironment: 'jest-environment-jsdom',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@repo/db$': '<rootDir>/../../packages/db',
    '^resend$': '<rootDir>/src/tests/mocks/resend.js',
  },
  // Allow transforming local packages and ESM-only libs
  transformIgnorePatterns: [
    '/node_modules/(?!(@repo|resend)/)',
  ],
  modulePathIgnorePatterns: ['<rootDir>/src/tests/e2e'],
}

// createJestConfig is exported this way to ensure that next/jest can load the Next.js config which is async
module.exports = createJestConfig(customJestConfig)
