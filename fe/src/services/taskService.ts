import { apiClient } from '../api/apiClient';
import { CreateTaskInput, Task } from '../types/task';

export interface TaskApiResponse {
  message?: string;
}

export const taskService = {
  getAll: async (): Promise<Task[]> => {
    return apiClient.get<Task[]>('/tasks');
  },

  getByProject: async (projectId: number): Promise<Task[]> => {
    return apiClient.get<Task[]>(`/tasks/project/${projectId}`);
  },

  getById: async (id: number): Promise<Task> => {
    return apiClient.get<Task>(`/tasks/${id}`);
  },

  search: async (keyword: string): Promise<Task[]> => {
    return apiClient.get<Task[]>(`/tasks/search/${encodeURIComponent(keyword)}`);
  },

  create: async (payload: CreateTaskInput & { task_id: number }): Promise<TaskApiResponse> => {
    return apiClient.post<TaskApiResponse>('/tasks', payload);
  },

  update: async (id: number, payload: Partial<Task>): Promise<TaskApiResponse> => {
    return apiClient.put<TaskApiResponse>(`/tasks/${id}`, payload);
  },

  delete: async (id: number): Promise<TaskApiResponse> => {
    return apiClient.delete<TaskApiResponse>(`/tasks/${id}`);
  },
};
