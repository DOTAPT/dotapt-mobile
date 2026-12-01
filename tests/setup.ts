import { jest } from '@jest/globals';
jest.mock('@react-native-async-storage/async-storage', () =>
    require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('expo-crypto', () => ({
    CryptoDigestAlgorithm: { SHA256: 'sha256' },
    digestStringAsync: jest.fn(async (_algorithm: string, value: string) =>
        require('node:crypto').createHash('sha256').update(value).digest('hex'),
    ),
    randomUUID: () => require('node:crypto').randomUUID(),
}));
