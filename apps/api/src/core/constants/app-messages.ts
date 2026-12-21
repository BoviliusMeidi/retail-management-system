export const APP_MESSAGES = {
    COMMON_SUCCESS: 'Request processed successfully.',
    COMMON_INTERNAL_ERROR: 'An unexpected error occurred. Please try again later.',
    COMMON_NOT_FOUND: 'The requested resource was not found.',
    COMMON_BAD_REQUEST: 'Invalid request parameters.',
    COMMON_UNAUTHORIZED: 'Authentication is required to access this resource.',
    COMMON_FORBIDDEN: 'You do not have permission to perform this action.',
    COMMON_CONFLICT: 'The request conflicts with existing data.',
} as const;

export type AppMessageKey = keyof typeof APP_MESSAGES;
