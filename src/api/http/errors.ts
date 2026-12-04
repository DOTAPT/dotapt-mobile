export type ApiErrorKind =
    'forbidden' | 'network' | 'validation' | 'unauthorized' | 'conflict' | 'not-found' | 'configuration';

export class ApiError extends Error {
    constructor(
        message: string,
        public readonly kind: ApiErrorKind = 'network',
    ) {
        super(message);
        this.name = 'ApiError';
    }
}

export const errorMessage = (error: unknown) =>
    error instanceof ApiError ? error.message : 'Не удалось загрузить данные. Попробуйте ещё раз.';
