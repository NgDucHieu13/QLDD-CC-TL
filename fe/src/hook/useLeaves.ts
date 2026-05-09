import { useCallback, useEffect, useState } from 'react';
import { CreateLeaveInput, Leave } from '../types/leave';
import { leaveService } from '../services/leaveService';

export const useLeaves = (myOnly = false) => {
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  const loadLeaves = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = myOnly ? await leaveService.getMy() : await leaveService.getAll();
      setLeaves(data);
    } catch (err: any) {
      setError(err?.message || 'Không thể tải danh sách đơn nghỉ phép');
    } finally {
      setLoading(false);
    }
  }, [myOnly]);

  useEffect(() => {
    loadLeaves();
  }, [loadLeaves]);

  const createLeave = async (payload: CreateLeaveInput) => {
    setLoading(true);
    try {
      await leaveService.create(payload);
      await loadLeaves();
      return true;
    } catch (err: any) {
      setError(err?.message || 'Không thể tạo đơn nghỉ phép');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const updateLeave = async (id: number, payload: Partial<Leave>) => {
    setLoading(true);
    try {
      await leaveService.update(id, payload);
      await loadLeaves();
      return true;
    } catch (err: any) {
      setError(err?.message || 'Không thể cập nhật đơn nghỉ phép');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const deleteLeave = async (id: number) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa đơn nghỉ phép này?')) return false;
    setLoading(true);
    try {
      await leaveService.delete(id);
      await loadLeaves();
      return true;
    } catch (err: any) {
      setError(err?.message || 'Không thể xóa đơn nghỉ phép');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const approveLeave = async (id: number) => {
    if (!window.confirm('Bạn có chắc chắn muốn duyệt đơn nghỉ phép này?')) return false;
    setLoading(true);
    try {
      await leaveService.approve(id);
      await loadLeaves();
      return true;
    } catch (err: any) {
      setError(err?.message || 'Không thể duyệt đơn nghỉ phép');
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { leaves, loading, error, loadLeaves, createLeave, updateLeave, deleteLeave, approveLeave };
};
