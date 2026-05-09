import { apiClient } from '../api/apiClient';
import { Timesheet, CreateTimesheetInput } from '../types/timesheet';

export interface TimesheetApiResponse {
  message?: string;
}

export const timesheetService = {
  getAll: async (): Promise<Timesheet[]> => {
    return apiClient.get<Timesheet[]>('/timesheets');
  },

  getById: async (id: number): Promise<Timesheet> => {
    return apiClient.get<Timesheet>(`/timesheets/${id}`);
  },

  create: async (payload: CreateTimesheetInput & { timesheet_id: number }): Promise<TimesheetApiResponse> => {
    return apiClient.post<TimesheetApiResponse>('/timesheets', payload);
  },

  update: async (id: number, payload: Partial<Timesheet>): Promise<TimesheetApiResponse> => {
    return apiClient.put<TimesheetApiResponse>(`/timesheets/${id}`, payload);
  },

  delete: async (id: number): Promise<TimesheetApiResponse> => {
    return apiClient.delete<TimesheetApiResponse>(`/timesheets/${id}`);
  },

  approve: async (id: number): Promise<TimesheetApiResponse> => {
    return apiClient.put<TimesheetApiResponse>(`/timesheets/${id}/approve`);
  },
};
