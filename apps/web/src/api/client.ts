import type { FieldError, ValidationErrorResponse } from '@bond/contract';
import axios, { isAxiosError } from 'axios';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly errors: FieldError[] = [],
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001',
  headers: { Accept: 'application/json' },
});

// Only responses become ApiError; network errors and cancellations pass through unchanged.
apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (
      isAxiosError<Partial<ValidationErrorResponse>>(error) &&
      error.response
    ) {
      const { status, data } = error.response;
      throw new ApiError(
        status,
        data?.message ?? `Request failed with status ${status}`,
        data?.errors ?? [],
      );
    }
    throw error;
  },
);
