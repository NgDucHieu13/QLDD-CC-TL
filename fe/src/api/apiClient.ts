import { ApiError } from './apiError';
import { API_BASE_URL } from './config';
import { clearAuthStorage, getToken } from './tokenStorage';

type RequestMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';

type RequestOptions = Omit<RequestInit, 'body' | 'method'> & {
  body?: unknown;
};

const buildUrl = (endpoint: string): string => {
  const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${API_BASE_URL}${normalizedEndpoint}`;
};

const getErrorMessage = (status: number, data: any): string => {
  if (data?.message) {
    return data.message;
  }

  switch (status) {
    case 401:
      return 'Token không hợp lệ hoặc đã hết hạn.';
    case 403:
      return 'Bạn không có quyền truy cập chức năng này.';
    case 404:
      return 'Không tìm thấy API hoặc dữ liệu yêu cầu.';
    default:
      return 'Có lỗi xảy ra khi gọi server.';
  }
};

const request = async <T>(
  method: RequestMethod,
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> => {
  const token = getToken();
  const headers = new Headers(options.headers);

  if (!headers.has('Content-Type') && options.body !== undefined) {
    headers.set('Content-Type', 'application/json');
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(buildUrl(endpoint), {
    ...options,
    method,
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const contentType = response.headers.get('content-type');
  const data = contentType?.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    if (response.status === 401) {
      clearAuthStorage();
    }

    throw new ApiError(getErrorMessage(response.status, data), response.status, data);
  }

  return data as T;
};

export const apiClient = {
  get: <T>(endpoint: string, options?: RequestOptions) => request<T>('GET', endpoint, options),
  post: <T>(endpoint: string, body?: unknown, options?: RequestOptions) => request<T>('POST', endpoint, { ...options, body }),
  put: <T>(endpoint: string, body?: unknown, options?: RequestOptions) => request<T>('PUT', endpoint, { ...options, body }),
  patch: <T>(endpoint: string, body?: unknown, options?: RequestOptions) => request<T>('PATCH', endpoint, { ...options, body }),
  delete: <T>(endpoint: string, options?: RequestOptions) => request<T>('DELETE', endpoint, options),
};
