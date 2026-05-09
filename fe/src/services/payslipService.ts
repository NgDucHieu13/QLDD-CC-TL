import { apiClient } from '../api/apiClient';
import { CreatePayslipInput, Payslip } from '../types/payroll';
import { PayrollApiResponse } from './payrollPolicyService';

export const payslipService = {
  getAll: async (): Promise<Payslip[]> => {
    return apiClient.get<Payslip[]>('/payslips');
  },

  getMy: async (): Promise<Payslip[]> => {
    return apiClient.get<Payslip[]>('/payslips/my');
  },

  getById: async (id: number): Promise<Payslip> => {
    return apiClient.get<Payslip>(`/payslips/${id}`);
  },

  create: async (payload: CreatePayslipInput): Promise<PayrollApiResponse> => {
    return apiClient.post<PayrollApiResponse>('/payslips', payload);
  },

  update: async (id: number, payload: Partial<Payslip>): Promise<PayrollApiResponse> => {
    return apiClient.put<PayrollApiResponse>(`/payslips/${id}`, payload);
  },

  delete: async (id: number): Promise<PayrollApiResponse> => {
    return apiClient.delete<PayrollApiResponse>(`/payslips/${id}`);
  },
};
