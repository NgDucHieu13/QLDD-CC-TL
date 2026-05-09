import { apiClient } from '../api/apiClient';
import { CreateLeaveInput, Leave } from '../types/leave';

export interface LeaveApiResponse {
  message?: string;
}

export const leaveService = {
  getAll: async (): Promise<Leave[]> => {
    return apiClient.get<Leave[]>('/leaves');
  },

  getMy: async (): Promise<Leave[]> => {
    return apiClient.get<Leave[]>('/leaves/my');
  },

  getById: async (id: number): Promise<Leave> => {
    return apiClient.get<Leave>(`/leaves/${id}`);
  },

  create: async (payload: CreateLeaveInput): Promise<LeaveApiResponse> => {
    return apiClient.post<LeaveApiResponse>('/leaves', payload);
  },

  update: async (id: number, payload: Partial<Leave>): Promise<LeaveApiResponse> => {
    return apiClient.put<LeaveApiResponse>(`/leaves/${id}`, payload);
  },

  delete: async (id: number): Promise<LeaveApiResponse> => {
    return apiClient.delete<LeaveApiResponse>(`/leaves/${id}`);
  },

  approve: async (id: number): Promise<LeaveApiResponse> => {
    return apiClient.put<LeaveApiResponse>(`/leaves/${id}/approve`, {});
  },
};
