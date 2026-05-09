import { useState, useEffect, useCallback } from 'react';
import { CreateTaskInput, Task } from '../types/task';
import { taskService } from '../services/taskService';

export const useTasks = (projectId?: number) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = projectId ? await taskService.getByProject(projectId) : await taskService.getAll();
      setTasks(data);
    } catch (err: any) {
      setError(err?.message || 'Không thể tải danh sách công việc');
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const createTask = async (payload: CreateTaskInput & { task_id: number }) => {
    setLoading(true);
    try {
      await taskService.create(payload);
      await loadTasks();
      return true;
    } catch (err: any) {
      setError(err?.message || 'Không thể tạo công việc');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const updateTask = async (id: number, payload: Partial<Task>) => {
    setLoading(true);
    try {
      await taskService.update(id, payload);
      await loadTasks();
      return true;
    } catch (err: any) {
      setError(err?.message || 'Không thể cập nhật công việc');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const deleteTask = async (id: number) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa công việc này?')) return false;
    setLoading(true);
    try {
      await taskService.delete(id);
      await loadTasks();
      return true;
    } catch (err: any) {
      setError(err?.message || 'Không thể xóa công việc');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const searchTasks = async (keyword: string) => {
    setLoading(true);
    try {
      const data = await taskService.search(keyword);
      setTasks(projectId ? data.filter((task) => task.project_id === projectId) : data);
    } catch (err: any) {
      setError(err?.message || 'Không thể tìm kiếm');
    } finally {
      setLoading(false);
    }
  };

  return { tasks, loading, error, loadTasks, createTask, updateTask, deleteTask, searchTasks };
};
