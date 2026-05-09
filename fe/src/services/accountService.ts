import { apiClient } from '../api/apiClient';
import { Account, CreateAccountInput, UpdateAccountInput } from '../types/account';

interface AccountResponse {
  message?: string;
  account?: Account;
}

export const accountService = {
  getAll: async (): Promise<Account[]> => {
    return apiClient.get<Account[]>('/accounts');
  },

  getMe: async (): Promise<Account> => {
    return apiClient.get<Account>('/accounts/me');
  },

  create: async (payload: CreateAccountInput): Promise<AccountResponse> => {
    return apiClient.post<AccountResponse>('/accounts', payload);
  },

  update: async (id_user: number, payload: UpdateAccountInput): Promise<AccountResponse> => {
    return apiClient.put<AccountResponse>(`/accounts/${id_user}`, payload);
  },

  delete: async (id_user: number): Promise<AccountResponse> => {
    return apiClient.delete<AccountResponse>(`/accounts/${id_user}`);
  },
};
