import { apiClient } from '../api/apiClient';
import { User, CreateUserInput } from '../types/employee';

export interface ApiResponse {
  message?: string;
}

export interface CreateUserResponse extends ApiResponse {
  user?: User;
}

export const userService = {
  getAll: async (): Promise<User[]> => {
    return apiClient.get<User[]>('/users');
  },

  getAvailable: async (): Promise<User[]> => {
    return apiClient.get<User[]>('/users/available');
  },

  getById: async (id: number): Promise<User> => {
    return apiClient.get<User>(`/users/${id}`);
  },

  search: async (keyword: string): Promise<User[]> => {
    return apiClient.get<User[]>(`/users/search/${encodeURIComponent(keyword)}`);
  },

  create: async (payload: CreateUserInput): Promise<CreateUserResponse> => {
    return apiClient.post<CreateUserResponse>('/users', payload);
  },

  update: async (id: number, payload: Partial<User>): Promise<ApiResponse> => {
    return apiClient.put<ApiResponse>(`/users/${id}`, payload);
  },

  delete: async (id: number): Promise<ApiResponse> => {
    return apiClient.delete<ApiResponse>(`/users/${id}`);
  },

  getAccountByUserId: async (id_user: number): Promise<{ username: string; role: string } | null> => {
    return apiClient.get<{ username: string; role: string }>(`/users/${id_user}/account`);
  },

  createAccount: async (payload: { id_user: number; username: string; password: string; role: string }): Promise<ApiResponse> => {
    // Giả định endpoint tạo tài khoản; backend cần bổ sung nếu chưa có
    return apiClient.post<ApiResponse>('/accounts', payload);
  },
};
