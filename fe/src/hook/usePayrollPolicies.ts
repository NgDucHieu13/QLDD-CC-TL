import { useCallback, useEffect, useState } from 'react';
import { CreatePayrollPolicyInput, PayrollPolicy } from '../types/payroll';
import { payrollPolicyService } from '../services/payrollPolicyService';

export const usePayrollPolicies = () => {
  const [policies, setPolicies] = useState<PayrollPolicy[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  const loadPolicies = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await payrollPolicyService.getAll();
      setPolicies(data);
    } catch (err: any) {
      setError(err?.message || 'Không thể tải danh sách chính sách lương');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPolicies();
  }, [loadPolicies]);

  const createPolicy = async (payload: CreatePayrollPolicyInput) => {
    setLoading(true);
    try {
      await payrollPolicyService.create(payload);
      await loadPolicies();
      return true;
    } catch (err: any) {
      setError(err?.message || 'Không thể tạo chính sách lương');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const updatePolicy = async (id: number, payload: Partial<PayrollPolicy>) => {
    setLoading(true);
    try {
      await payrollPolicyService.update(id, payload);
      await loadPolicies();
      return true;
    } catch (err: any) {
      setError(err?.message || 'Không thể cập nhật chính sách lương');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const deletePolicy = async (id: number) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa chính sách lương này?')) return false;
    setLoading(true);
    try {
      await payrollPolicyService.delete(id);
      await loadPolicies();
      return true;
    } catch (err: any) {
      setError(err?.message || 'Không thể xóa chính sách lương');
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { policies, loading, error, loadPolicies, createPolicy, updatePolicy, deletePolicy };
};
