process.env.EXPO_PUBLIC_USE_MOCK_API ??= 'true';

module.exports = {
    preset: 'jest-expo',
    moduleNameMapper: { '^@/(.*)$': '<rootDir>/src/$1' },
    setupFilesAfterEnv: ['<rootDir>/tests/setup.ts'],
    testMatch: ['<rootDir>/tests/**/*.test.{ts,tsx}'],
};
