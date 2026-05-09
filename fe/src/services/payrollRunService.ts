import { apiClient } from '../api/apiClient';
import { CreatePayrollRunInput, PayrollRun } from '../types/payroll';
import { PayrollApiResponse } from './payrollPolicyService';

export const payrollRunService = {
  getAll: async (): Promise<PayrollRun[]> => {
    return apiClient.get<PayrollRun[]>('/payroll-runs');
  },

  getById: async (id: number): Promise<PayrollRun> => {
    return apiClient.get<PayrollRun>(`/payroll-runs/${id}`);
  },

  create: async (payload: CreatePayrollRunInput): Promise<PayrollApiResponse> => {
    return apiClient.post<PayrollApiResponse>('/payroll-runs', payload);
  },

  update: async (id: number, payload: Partial<PayrollRun>): Promise<PayrollApiResponse> => {
    return apiClient.put<PayrollApiResponse>(`/payroll-runs/${id}`, payload);
  },

  delete: async (id: number): Promise<PayrollApiResponse> => {
    return apiClient.delete<PayrollApiResponse>(`/payroll-runs/${id}`);
  },
};
