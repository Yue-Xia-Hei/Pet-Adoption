const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3011';

export type ApiRequestOptions = RequestInit & {
  raw?: boolean;
};

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options.headers || {}),
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || '请求失败');
  }

  return data as T;
}

export { API_BASE_URL };
