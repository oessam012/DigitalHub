import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';

interface ProblemDetails {
  title?: string;
  detail?: string;
  errors?: Record<string, string[]>;
}

export function isConflict(error: unknown): boolean {
  return error instanceof HttpErrorResponse && error.status === HttpStatusCode.Conflict;
}

export function toErrorMessage(error: unknown, fallback: string): string {
  if (!(error instanceof HttpErrorResponse)) {
    return fallback;
  }
  if (error.status === 0) {
    return "Can't reach the server. Check that the API is running and try again.";
  }

  const problem = error.error as ProblemDetails | null;
  const fieldErrors = Object.values(problem?.errors ?? {})
    .flat()
    .join(' ');
  return problem?.detail || fieldErrors || problem?.title || fallback;
}
