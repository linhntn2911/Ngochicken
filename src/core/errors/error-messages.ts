import { vi } from '../i18n/vi';

export interface FoundationError {
  code: string;
  userMessage: string;
  retryable: boolean;
  correlationId?: string;
  cause?: unknown;
}

export function createFoundationError(
  code: string,
  userMessage: string = vi.states.errorDefaultMessage,
  options?: {
    retryable?: boolean;
    correlationId?: string;
    cause?: unknown;
  },
): FoundationError {
  return {
    code,
    userMessage,
    retryable: options?.retryable ?? true,
    correlationId: options?.correlationId,
    cause: options?.cause,
  };
}

export function toSafeFoundationError(error: unknown, code = 'UNEXPECTED_ERROR'): FoundationError {
  if (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    'userMessage' in error &&
    typeof (error as FoundationError).code === 'string' &&
    typeof (error as FoundationError).userMessage === 'string'
  ) {
    return error as FoundationError;
  }

  return createFoundationError(code, vi.states.errorDefaultMessage, {
    retryable: true,
    cause: error,
  });
}
