import axios from "axios";

const DEFAULT_API_BASE_URL = "https://jsonplaceholder.typicode.com";

export function resolveSafeApiBaseUrl(rawUrl?: string): string {
  const candidate = rawUrl?.trim();
  if (!candidate) {
    return DEFAULT_API_BASE_URL;
  }

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "https:") {
      return DEFAULT_API_BASE_URL;
    }
    return parsed.origin + parsed.pathname.replace(/\/+$/, "");
  } catch {
    return DEFAULT_API_BASE_URL;
  }
}

export const apiClient = axios.create({
  baseURL: resolveSafeApiBaseUrl(process.env.NEXT_PUBLIC_API_BASE_URL),
  timeout: 10_000,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

export function getApiErrorMessage(
  error: unknown,
  fallback = "Something went wrong while communicating with the server."
): string {
  if (axios.isAxiosError(error)) {
    if (error.code === "ECONNABORTED") {
      return "The request timed out. Please check your connection and try again.";
    }
    if (!error.response) {
      return "Network error. Please verify your internet connection and retry.";
    }
    const status = error.response.status;
    if (status === 404) {
      return "The requested resource could not be found.";
    }
    if (status >= 500) {
      return "The posts service is temporarily unavailable. Please try again shortly.";
    }
    return `Request failed with status ${status}. Please try again.`;
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return fallback;
}
