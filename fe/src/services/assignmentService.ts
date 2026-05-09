import { apiClient } from '../api/apiClient';
import { Assignment, CreateAssignmentInput } from '../types/assignment';

export interface AssignmentApiResponse {
  message?: string;
}

export const assignmentService = {
  getAll: async (): Promise<Assignment[]> => {
    return apiClient.get<Assignment[]>('/assignments');
  },

  getById: async (id: number): Promise<Assignment> => {
    return apiClient.get<Assignment>(`/assignments/${id}`);
  },

  create: async (payload: CreateAssignmentInput & { assignment_id: number }): Promise<AssignmentApiResponse> => {
    return apiClient.post<AssignmentApiResponse>('/assignments', payload);
  },

  update: async (id: number, payload: Partial<Assignment>): Promise<AssignmentApiResponse> => {
    return apiClient.put<AssignmentApiResponse>(`/assignments/${id}`, payload);
  },

  delete: async (id: number): Promise<AssignmentApiResponse> => {
    return apiClient.delete<AssignmentApiResponse>(`/assignments/${id}`);
  },
};
