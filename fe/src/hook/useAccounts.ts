import { useCallback, useEffect, useState } from 'react';
import { Account, CreateAccountInput, UpdateAccountInput } from '../types/account';
import { accountService } from '../services/accountService';
import { authService } from '../services/authService';

export const useAccounts = () => {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const user = authService.getCurrentUser();

  const loadAccounts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = user?.role === 'Admin'
        ? await accountService.getAll()
        : user?.role === 'Employee'
          ? [await accountService.getMe()]
          : [];
      setAccounts(data);
    } catch (err: any) {
      setError(err?.message || 'Không thể tải danh sách tài khoản');
    } finally {
      setLoading(false);
    }
  }, [user?.role]);

  useEffect(() => {
    loadAccounts();
  }, [loadAccounts]);

  const createAccount = async (payload: CreateAccountInput) => {
    setLoading(true);
    setError(null);
    try {
      await accountService.create(payload);
      await loadAccounts();
      return true;
    } catch (err: any) {
      setError(err?.message || 'Không thể tạo tài khoản');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const updateAccount = async (id_user: number, payload: UpdateAccountInput) => {
    setLoading(true);
    setError(null);
    try {
      await accountService.update(id_user, payload);
      await loadAccounts();
      return true;
    } catch (err: any) {
      setError(err?.message || 'Không thể cập nhật tài khoản');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const deleteAccount = async (id_user: number) => {
    if (!window.confirm('Bạn có chắc muốn xóa tài khoản này?')) return false;

    setLoading(true);
    setError(null);
    try {
      await accountService.delete(id_user);
      await loadAccounts();
      return true;
    } catch (err: any) {
      setError(err?.message || 'Không thể xóa tài khoản');
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { accounts, loading, error, createAccount, updateAccount, deleteAccount, loadAccounts };
};
