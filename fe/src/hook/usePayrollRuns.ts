import { useCallback, useEffect, useState } from 'react';
import { CreatePayrollRunInput, PayrollRun } from '../types/payroll';
import { payrollRunService } from '../services/payrollRunService';

export const usePayrollRuns = () => {
  const [runs, setRuns] = useState<PayrollRun[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  const loadRuns = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await payrollRunService.getAll();
      setRuns(data);
    } catch (err: any) {
      setError(err?.message || 'Không thể tải danh sách kỳ lương');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRuns();
  }, [loadRuns]);

  const createRun = async (payload: CreatePayrollRunInput) => {
    setLoading(true);
    try {
      await payrollRunService.create(payload);
      await loadRuns();
      return true;
    } catch (err: any) {
      setError(err?.message || 'Không thể tạo kỳ lương');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const updateRun = async (id: number, payload: Partial<PayrollRun>) => {
    setLoading(true);
    try {
      await payrollRunService.update(id, payload);
      await loadRuns();
      return true;
    } catch (err: any) {
      setError(err?.message || 'Không thể cập nhật kỳ lương');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const deleteRun = async (id: number) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa kỳ lương này?')) return false;
    setLoading(true);
    try {
      await payrollRunService.delete(id);
      await loadRuns();
      return true;
    } catch (err: any) {
      setError(err?.message || 'Không thể xóa kỳ lương');
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { runs, loading, error, loadRuns, createRun, updateRun, deleteRun };
};
