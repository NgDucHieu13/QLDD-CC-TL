import { apiClient } from '../api/apiClient';
import { clearAuthStorage, getStoredUser, getToken, setStoredUser, setToken } from '../api/tokenStorage';

export interface LoginPayload {
  username: string;
  password: string;
}

export interface AuthUser {
  id: number;
  username: string;
  fullName: string;
  role: string;
}

export interface LoginResponse {
  message: string;
  token: string;
  user: AuthUser;
}

export const authService = {
  login: async (payload: LoginPayload): Promise<LoginResponse> => {
    const response = await apiClient.post<LoginResponse>('/auth/login', payload);

    setToken(response.token);
    setStoredUser(response.user);

    return response;
  },

  logout: (): void => {
    clearAuthStorage();
  },

  getCurrentToken: (): string | null => {
    return getToken();
  },

  getCurrentUser: (): AuthUser | null => {
    return getStoredUser<AuthUser>();
  },

  isAuthenticated: (): boolean => {
    return Boolean(getToken());
  },
};
