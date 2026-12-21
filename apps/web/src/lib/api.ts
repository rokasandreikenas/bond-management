import type {
  BondListQueryInput,
  BondListResponse,
  ValidationErrorResponse,
} from '@bond/contract';

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly body?: ValidationErrorResponse,
  ) {
    super(body?.message ?? `Request failed with status ${status}`);
    this.name = 'ApiError';
  }
}

const readErrorBody = async (response: Response) => {
  try {
    return (await response.json()) as ValidationErrorResponse;
  } catch {
    return undefined;
  }
};

const request = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: { Accept: 'application/json', ...init?.headers },
  });
  if (!response.ok) {
    throw new ApiError(response.status, await readErrorBody(response));
  }
  return (await response.json()) as T;
};

export const toBondListSearch = (query: BondListQueryInput) => {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === '') continue;
    search.set(key, Array.isArray(value) ? value.join(',') : String(value));
  }
  return search.toString();
};

export const fetchBonds = (query: BondListQueryInput, signal?: AbortSignal) =>
  request<BondListResponse>(`/bonds?${toBondListSearch(query)}`, { signal });
