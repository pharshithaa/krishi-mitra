/**
 * API utility functions for making requests with language headers
 */
import i18n from '../i18n';

/**
 * Get the current language code from i18n
 * @returns Language code (en, hi, mr, bn, te, ta)
 */
export function getCurrentLanguage(): string {
  const lang = i18n.language || 'en';
  // Extract base language code (e.g., 'en-US' -> 'en')
  return lang.split('-')[0].toLowerCase();
}

/**
 * Get default headers for API requests including language
 * @param additionalHeaders - Additional headers to include
 * @returns Headers object with Content-Type and X-Language
 */
export function getApiHeaders(additionalHeaders: Record<string, string> = {}): HeadersInit {
  const language = getCurrentLanguage();

  return {
    'Content-Type': 'application/json',
    'X-Language': language,
    ...additionalHeaders,
  };
}

/**
 * Get headers for API requests that need authentication
 * @param token - Authentication token
 * @param additionalHeaders - Additional headers to include
 * @returns Headers object with Authorization, Content-Type, and X-Language
 */
export function getAuthHeaders(
  token: string | null,
  additionalHeaders: Record<string, string> = {}
): HeadersInit {
  const baseHeaders = getApiHeaders(additionalHeaders);

  if (token) {
    return {
      ...baseHeaders,
      Authorization: `Bearer ${token}`,
    };
  }

  return baseHeaders;
}

/**
 * Get headers for file upload requests
 * @param token - Authentication token
 * @returns Headers object with Authorization and X-Language (no Content-Type for FormData)
 */
export function getFileUploadHeaders(token: string | null): HeadersInit {
  const headers: HeadersInit = {
    'X-Language': getCurrentLanguage(),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  return headers;
}

/**
 * Get API base URL from environment
 */
export function getApiBase(): string {
  return import.meta.env.VITE_API_BASE || "http://127.0.0.1:8000";
}

