import { useState, useEffect, useCallback } from 'react';
import { Project, CreateProjectInput } from '../types/project';
import { projectService } from '../services/projectService';

export const useProjects = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await projectService.getAll();
      setProjects(data);
    } catch (err: any) {
      setError(err?.message || 'Không thể tải danh sách dự án');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const createProject = async (payload: CreateProjectInput & { project_id: number }) => {
    setLoading(true);
    try {
      await projectService.create(payload);
      await loadProjects();
      return true;
    } catch (err: any) {
      setError(err?.message || 'Không thể tạo dự án');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const updateProject = async (id: number, payload: Partial<Project>) => {
    setLoading(true);
    try {
      await projectService.update(id, payload);
      await loadProjects();
      return true;
    } catch (err: any) {
      setError(err?.message || 'Không thể cập nhật dự án');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const deleteProject = async (id: number) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa dự án này?')) return false;
    setLoading(true);
    try {
      await projectService.delete(id);
      await loadProjects();
      return true;
    } catch (err: any) {
      setError(err?.message || 'Không thể xóa dự án');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const searchProjects = async (keyword: string) => {
    setLoading(true);
    try {
      const data = await projectService.search(keyword);
      setProjects(data);
    } catch (err: any) {
      setError(err?.message || 'Không thể tìm kiếm');
    } finally {
      setLoading(false);
    }
  };

  return { projects, loading, error, loadProjects, createProject, updateProject, deleteProject, searchProjects };
};