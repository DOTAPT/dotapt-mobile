const apiUrl = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, '') ?? '';

export const env = {
    apiUrl,
    requestUrl: apiUrl,
    useMockApi: process.env.EXPO_PUBLIC_USE_MOCK_API === 'true',
    mockScenario: process.env.EXPO_PUBLIC_MOCK_SCENARIO ?? 'success',
    requestTimeoutMs: 90000,
} as const;