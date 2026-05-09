import { useState, useEffect, useCallback } from 'react';
import { User } from '../types/employee';
import { userService } from '../services/userService';

export const useUsers = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await userService.getAll();
      setUsers(data);
    } catch (err: any) {
      setError(err?.message || 'Không thể tải danh sách nhân viên');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const getById = async (id: number): Promise<User | null> => {
    try {
      return await userService.getById(id);
    } catch (err: any) {
      setError(err?.message || 'Không thể tải thông tin nhân viên');
      return null;
    }
  };

  const createUser = async (payload: User): Promise<User | null> => {
    setLoading(true);
    try {
      const response = await userService.create(payload);
      await loadUsers();
      return response.user || null;
    } catch (err: any) {
      setError(err?.message || 'Không thể thêm nhân viên');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const updateUser = async (id: number, payload: Partial<User>) => {
    setLoading(true);
    try {
      await userService.update(id, payload);
      await loadUsers();
      return true;
    } catch (err: any) {
      setError(err?.message || 'Không thể cập nhật nhân viên');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (id: number) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa nhân viên này?')) return false;
    setLoading(true);
    try {
      await userService.delete(id);
      await loadUsers();
      return true;
    } catch (err: any) {
      setError(err?.message || 'Không thể xóa nhân viên');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const searchUsers = async (keyword: string) => {
    setLoading(true);
    try {
      if (!keyword.trim()) {
        await loadUsers();
        return;
      }
      const data = await userService.search(keyword.trim());
      setUsers(data);
    } catch (err: any) {
      setError(err?.message || 'Không thể tìm kiếm');
    } finally {
      setLoading(false);
    }
  };

  return { users, loading, error, loadUsers, getById, createUser, updateUser, deleteUser, searchUsers };
};