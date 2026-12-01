export const env = {
    apiUrl: process.env.EXPO_PUBLIC_API_URL?.trim() ?? '',
    useMockApi: process.env.EXPO_PUBLIC_USE_MOCK_API !== 'false',
    mockScenario: process.env.EXPO_PUBLIC_MOCK_SCENARIO ?? 'success',
    requestTimeoutMs: 12000,
} as const;
