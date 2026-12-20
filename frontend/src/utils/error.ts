import axios from 'axios';

interface ValidationErrorItem {
  msg?: string;
}

interface ApiErrorBody {
  detail?: string | ValidationErrorItem[];
}

export function getErrorMessage(
  error: unknown,
  fallback = 'Произошла ошибка'
): string {
  if (axios.isAxiosError<ApiErrorBody>(error)) {
    const detail = error.response?.data?.detail;
    if (typeof detail === 'string') return detail;
    if (Array.isArray(detail) && detail.length > 0) {
      return detail.map((item) => item.msg || JSON.stringify(item)).join('; ');
    }
    if (error.message) return error.message;
  }
  if (error instanceof Error) return error.message;
  return fallback;
}
