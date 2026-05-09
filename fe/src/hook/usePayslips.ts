import { useCallback, useEffect, useState } from 'react';
import { CreatePayslipInput, Payslip } from '../types/payroll';
import { payslipService } from '../services/payslipService';

export const usePayslips = (myOnly = false) => {
  const [payslips, setPayslips] = useState<Payslip[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  const loadPayslips = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = myOnly ? await payslipService.getMy() : await payslipService.getAll();
      setPayslips(data);
    } catch (err: any) {
      setError(err?.message || 'Không thể tải danh sách phiếu lương');
    } finally {
      setLoading(false);
    }
  }, [myOnly]);

  useEffect(() => {
    loadPayslips();
  }, [loadPayslips]);

  const createPayslip = async (payload: CreatePayslipInput) => {
    setLoading(true);
    try {
      await payslipService.create(payload);
      await loadPayslips();
      return true;
    } catch (err: any) {
      setError(err?.message || 'Không thể tạo phiếu lương');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const updatePayslip = async (id: number, payload: Partial<Payslip>) => {
    setLoading(true);
    try {
      await payslipService.update(id, payload);
      await loadPayslips();
      return true;
    } catch (err: any) {
      setError(err?.message || 'Không thể cập nhật phiếu lương');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const deletePayslip = async (id: number) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa phiếu lương này?')) return false;
    setLoading(true);
    try {
      await payslipService.delete(id);
      await loadPayslips();
      return true;
    } catch (err: any) {
      setError(err?.message || 'Không thể xóa phiếu lương');
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { payslips, loading, error, loadPayslips, createPayslip, updatePayslip, deletePayslip };
};
