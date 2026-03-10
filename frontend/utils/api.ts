import Constants from "expo-constants";

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH";
  body?: unknown;
};

function normalizeUrl(url: string): string {
  return url.endsWith("/") ? url.slice(0, -1) : url;
}

export function getApiBaseUrl(): string {
  const fromConstants =
    (Constants.expoConfig?.extra?.backendUrl as string | undefined) ||
    (Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL as string | undefined) ||
    (Constants.expoConfig?.extra?.EXPO_BACKEND_URL as string | undefined);
  const fromEnv = process.env.EXPO_PUBLIC_BACKEND_URL;
  const fromLegacyEnv = process.env.EXPO_BACKEND_URL;

  const backendUrl = fromConstants || fromEnv || fromLegacyEnv;
  if (!backendUrl) {
    throw new Error("Backend URL is missing. Set EXPO_PUBLIC_BACKEND_URL.");
  }

  return `${normalizeUrl(backendUrl)}/api`;
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const baseUrl = getApiBaseUrl();
  const response = await fetch(`${baseUrl}${path}`, {
    method: options.method || "GET",
    headers: {
      "Content-Type": "application/json",
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.detail || "Request failed.");
  }

  return data as T;
}
