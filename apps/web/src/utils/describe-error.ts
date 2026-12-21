import { ApiError } from '@/api/client';

export const describeError = (error: unknown) => {
  if (!(error instanceof ApiError)) {
    return 'The server could not be reached. Check your connection and try again.';
  }
  if (error.errors.length > 0) {
    return error.errors.map((e) => `${e.path}: ${e.message}`).join(' · ');
  }
  return error.status >= 500
    ? `The server ran into a problem (${error.status}).`
    : error.message;
};
