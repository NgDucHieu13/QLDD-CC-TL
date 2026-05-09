import { useState, useEffect, useCallback } from 'react';
import { Assignment, CreateAssignmentInput } from '../types/assignment';
import { assignmentService } from '../services/assignmentService';

export const useAssignments = () => {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  const loadAssignments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await assignmentService.getAll();
      setAssignments(data);
    } catch (err: any) {
      setError(err?.message || 'Không thể tải danh sách phân công');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAssignments();
  }, [loadAssignments]);

  const createAssignment = async (payload: CreateAssignmentInput & { assignment_id: number }) => {
    setLoading(true);
    try {
      await assignmentService.create(payload);
      await loadAssignments();
      return true;
    } catch (err: any) {
      setError(err?.message || 'Không thể tạo phân công');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const updateAssignment = async (id: number, payload: Partial<Assignment>) => {
    setLoading(true);
    try {
      await assignmentService.update(id, payload);
      await loadAssignments();
      return true;
    } catch (err: any) {
      setError(err?.message || 'Không thể cập nhật phân công');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const deleteAssignment = async (id: number) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa phân công này?')) return false;
    setLoading(true);
    try {
      await assignmentService.delete(id);
      await loadAssignments();
      return true;
    } catch (err: any) {
      setError(err?.message || 'Không thể xóa phân công');
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { assignments, loading, error, loadAssignments, createAssignment, updateAssignment, deleteAssignment };
};
