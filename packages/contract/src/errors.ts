export type FieldError = { path: string; rule: string; message: string };

export type ValidationErrorResponse = {
  message: string;
  errors: FieldError[];
};

type PathSegment = PropertyKey | { key: PropertyKey };

type Issue = {
  message: string;
  path?: readonly PathSegment[] | undefined;
  code?: string;
  params?: { rule?: string };
};

export const toFieldErrors = (issues: readonly Issue[]): FieldError[] =>
  issues.map((issue) => ({
    path: (issue.path ?? [])
      .map((segment) =>
        String(typeof segment === 'object' ? segment.key : segment),
      )
      .join('.'),
    rule: issue.params?.rule ?? issue.code ?? 'invalid',
    message: issue.message,
  }));
