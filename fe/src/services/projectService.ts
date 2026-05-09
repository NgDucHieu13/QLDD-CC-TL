import { apiClient } from '../api/apiClient';
import { Project, CreateProjectInput } from '../types/project';

export interface ProjectApiResponse {
  message?: string;
}

export const projectService = {
  getAll: async (): Promise<Project[]> => {
    return apiClient.get<Project[]>('/projects');
  },

  getById: async (id: number): Promise<Project> => {
    return apiClient.get<Project>(`/projects/${id}`);
  },

  search: async (keyword: string): Promise<Project[]> => {
    return apiClient.get<Project[]>(`/projects/search/${encodeURIComponent(keyword)}`);
  },

  create: async (payload: CreateProjectInput & { project_id: number }): Promise<ProjectApiResponse> => {
    return apiClient.post<ProjectApiResponse>('/projects', payload);
  },

  update: async (id: number, payload: Partial<Project>): Promise<ProjectApiResponse> => {
    return apiClient.put<ProjectApiResponse>(`/projects/${id}`, payload);
  },

  delete: async (id: number): Promise<ProjectApiResponse> => {
    return apiClient.delete<ProjectApiResponse>(`/projects/${id}`);
  },
};
