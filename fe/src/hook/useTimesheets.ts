import { useState, useEffect, useCallback } from 'react';
import { Timesheet, CreateTimesheetInput } from '../types/timesheet';
import { timesheetService } from '../services/timesheetService';

export const useTimesheets = () => {
  const [timesheets, setTimesheets] = useState<Timesheet[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  const loadTimesheets = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await timesheetService.getAll();
      setTimesheets(data);
    } catch (err: any) {
      setError(err?.message || 'Không thể tải danh sách chấm công');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTimesheets();
  }, [loadTimesheets]);

  const createTimesheet = async (payload: CreateTimesheetInput & { timesheet_id: number }) => {
    setLoading(true);
    try {
      await timesheetService.create(payload);
      await loadTimesheets();
      return true;
    } catch (err: any) {
      setError(err?.message || 'Không thể tạo chấm công');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const updateTimesheet = async (id: number, payload: Partial<Timesheet>) => {
    setLoading(true);
    try {
      await timesheetService.update(id, payload);
      await loadTimesheets();
      return true;
    } catch (err: any) {
      setError(err?.message || 'Không thể cập nhật chấm công');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const deleteTimesheet = async (id: number) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa bản ghi chấm công này?')) return false;
    setLoading(true);
    try {
      await timesheetService.delete(id);
      await loadTimesheets();
      return true;
    } catch (err: any) {
      setError(err?.message || 'Không thể xóa chấm công');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const approveTimesheet = async (id: number) => {
    setLoading(true);
    try {
      await timesheetService.approve(id);
      await loadTimesheets();
      return true;
    } catch (err: any) {
      setError(err?.message || 'Không thể duyệt chấm công');
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { timesheets, loading, error, loadTimesheets, createTimesheet, updateTimesheet, deleteTimesheet, approveTimesheet };
};
