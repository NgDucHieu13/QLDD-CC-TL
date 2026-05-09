import { apiClient } from '../api/apiClient';
import { CreatePayrollPolicyInput, PayrollPolicy } from '../types/payroll';

export interface PayrollApiResponse {
  message?: string;
}

export const payrollPolicyService = {
  getAll: async (): Promise<PayrollPolicy[]> => {
    return apiClient.get<PayrollPolicy[]>('/payroll-policies');
  },

  getById: async (id: number): Promise<PayrollPolicy> => {
    return apiClient.get<PayrollPolicy>(`/payroll-policies/${id}`);
  },

  create: async (payload: CreatePayrollPolicyInput): Promise<PayrollApiResponse> => {
    return apiClient.post<PayrollApiResponse>('/payroll-policies', payload);
  },

  update: async (id: number, payload: Partial<PayrollPolicy>): Promise<PayrollApiResponse> => {
    return apiClient.put<PayrollApiResponse>(`/payroll-policies/${id}`, payload);
  },

  delete: async (id: number): Promise<PayrollApiResponse> => {
    return apiClient.delete<PayrollApiResponse>(`/payroll-policies/${id}`);
  },
};
