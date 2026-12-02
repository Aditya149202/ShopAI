import { HttpErrorResponse } from '@angular/common/http';

// Backend errors always look like { "detail": "message" }.
export function getErrorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      return 'Cannot reach the server. Please check that the backend is running.';
    }
    const detail = error.error?.detail;
    if (typeof detail === 'string' && detail) {
      return detail;
    }
  }
  return 'Something went wrong. Please try again.';
}
