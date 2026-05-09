import React, { FormEvent, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import MainLayout from '../components/layout/main';
import Button from '../components/ui/Button';
import { useTasks } from '../hook/useTasks';
import { useProjects } from '../hook/useProjects';
import { authService } from '../services/authService';
import { Task } from '../types/task';
import '../css/Employee.css';

const emptyForm = {
  task_id: '',
  project_id: '',
  task_name: '',
  description: '',
  status: 'Todo' as Task['status'],
  estimate_hours: '',
  start_date: '',
  end_date: '',
};

const PAGE_SIZE = 5;

const TaskPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const projectIdParam = searchParams.get('projectId');
  const projectId = projectIdParam ? Number(projectIdParam) : undefined;
  const { tasks, loading, error, createTask, updateTask, deleteTask, searchTasks, loadTasks } = useTasks(projectId);
  const { projects } = useProjects();
  const user = authService.getCurrentUser();
  const canEdit = user?.role === 'Admin' || user?.role === 'PM';

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const selectedProject = projects.find((project) => project.project_id === projectId);
  const totalPages = Math.max(1, Math.ceil(tasks.length / PAGE_SIZE));
  const paginatedTasks = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return tasks.slice(start, start + PAGE_SIZE);
  }, [tasks, currentPage]);
  const pageStart = tasks.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const pageEnd = Math.min(currentPage * PAGE_SIZE, tasks.length);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...emptyForm, project_id: projectId ? String(projectId) : '' });
    setFormError('');
    setShowForm(true);
  };

  const openEdit = (task: Task) => {
    setEditingId(task.task_id);
    setForm({
      task_id: String(task.task_id),
      project_id: String(task.project_id),
      task_name: task.task_name,
      description: task.description,
      status: task.status,
      estimate_hours: String(task.estimate_hours),
      start_date: task.start_date,
      end_date: task.end_date,
    });
    setFormError('');
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
    setFormError('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!form.task_name.trim()) {
      setFormError('Vui lòng nhập tên công việc');
      return;
    }
    if (!Number(form.project_id)) {
      setFormError('Vui lòng chọn dự án');
      return;
    }
    if (!form.start_date || !form.end_date) {
      setFormError('Vui lòng chọn ngày bắt đầu và kết thúc');
      return;
    }

    const payload = {
      project_id: Number(form.project_id),
      task_name: form.task_name.trim(),
      description: form.description.trim(),
      status: form.status,
      estimate_hours: Number(form.estimate_hours) || 0,
      start_date: form.start_date,
      end_date: form.end_date,
    };

    let ok: boolean;
    if (editingId !== null) {
      ok = await updateTask(editingId, payload);
    } else {
      const taskId = Number(form.task_id);
      if (!taskId) {
        setFormError('Vui lòng nhập mã công việc');
        return;
      }
      ok = await createTask({ ...payload, task_id: taskId });
    }

    if (ok) {
      closeForm();
    }
  };

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    if (search.trim()) {
      searchTasks(search.trim());
    } else {
      loadTasks();
    }
  };

  const statusClass = (status: string) => {
    const s = status.toLowerCase().replace(/\s+/g, '-');
    return `status-badge ${s}`;
  };

  const goToPage = (page: number) => {
    setCurrentPage(Math.min(Math.max(page, 1), totalPages));
  };

  return (
    <MainLayout>
      <div className="page-content">
        <div className="table-card project-card">
          <div className="page-header project-header">
            <div>
              <span className="project-eyebrow">Quản lý công việc</span>
              <h2>{selectedProject ? `Công việc dự án ${selectedProject.project_name}` : 'Danh sách công việc'}</h2>
              <p className="project-subtitle">Theo dõi trạng thái, thời gian và dự án của từng công việc.</p>
            </div>
            <div className="header-actions">
              <form onSubmit={handleSearch} className="search-form project-search">
                <input
                  type="text"
                  placeholder="Tìm kiếm công việc..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <Button label="Tìm" type="primary" disabled={loading} />
              </form>
              {canEdit && <Button label="+ Tạo công việc" type="primary" onClick={openCreate} disabled={loading} />}
            </div>
          </div>

          {error && <p className="page-error">{error}</p>}

          {loading ? (
            <p className="loading-text">Đang tải dữ liệu công việc...</p>
          ) : (
            <>
              <div className="project-summary">
                <div><strong>{tasks.length}</strong><span>Tổng công việc</span></div>
                <div><strong>{tasks.filter((task) => task.status === 'In Progress').length}</strong><span>Đang làm</span></div>
                <div><strong>{tasks.filter((task) => task.status === 'Done').length}</strong><span>Hoàn thành</span></div>
              </div>

              <div className="table-responsive">
                <table className="emp-table project-table">
                  <thead>
                    <tr>
                      <th>Mã CV</th>
                      <th>Tên công việc</th>
                      <th>Dự án</th>
                      <th>Mô tả</th>
                      <th>Giờ ước tính</th>
                      <th>Ngày bắt đầu</th>
                      <th>Ngày kết thúc</th>
                      <th>Trạng thái</th>
                      <th className="text-center">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedTasks.map((task) => (
                      <tr key={task.task_id}>
                        <td><span className="project-id">#{task.task_id}</span></td>
                        <td><strong>{task.task_name}</strong></td>
                        <td>{task.project_name || `Dự án #${task.project_id}`}</td>
                        <td className="project-description">{task.description}</td>
                        <td>{task.estimate_hours}</td>
                        <td>{task.start_date}</td>
                        <td>{task.end_date}</td>
                        <td><span className={statusClass(task.status)}>{task.status}</span></td>
                        <td className="text-center">
                          <div className="project-actions">
                            {canEdit && <Button label="Sửa" type="success" onClick={() => openEdit(task)} disabled={loading} />}
                            {canEdit && <Button label="Xóa" type="danger" onClick={() => deleteTask(task.task_id)} disabled={loading} />}
                          </div>
                        </td>
                      </tr>
                    ))}
                    {tasks.length === 0 && (
                      <tr>
                        <td colSpan={9} className="empty-row">Không có công việc nào.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {tasks.length > 0 && (
                <div className="pagination project-pagination">
                  <span>Hiển thị {pageStart}-{pageEnd} / {tasks.length}</span>
                  <div className="pagination-controls">
                    <button onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 1}>Trước</button>
                    {Array.from({ length: totalPages }, (_, index) => (
                      <button key={index + 1} className={currentPage === index + 1 ? 'active' : ''} onClick={() => goToPage(index + 1)}>
                        {index + 1}
                      </button>
                    ))}
                    <button onClick={() => goToPage(currentPage + 1)} disabled={currentPage === totalPages}>Sau</button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {showForm && (
          <div className="modal-overlay" onClick={closeForm}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3>{editingId !== null ? 'Chỉnh sửa công việc' : 'Tạo công việc mới'}</h3>
                <button className="modal-close" onClick={closeForm}>×</button>
              </div>

              <form onSubmit={handleSubmit} className="project-form">
                {formError && <p className="form-error">{formError}</p>}

                <div className="form-row">
                  <div className="form-group">
                    <label>Mã công việc</label>
                    <input type="number" value={form.task_id} onChange={(e) => setForm({ ...form, task_id: e.target.value })} disabled={editingId !== null} required={editingId === null} placeholder="VD: 1001" />
                  </div>
                  <div className="form-group">
                    <label>Tên công việc</label>
                    <input type="text" value={form.task_name} onChange={(e) => setForm({ ...form, task_name: e.target.value })} required placeholder="Nhập tên công việc" />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Dự án</label>
                    <select value={form.project_id} onChange={(e) => setForm({ ...form, project_id: e.target.value })} disabled={Boolean(projectId)} required>
                      <option value="">Chọn dự án</option>
                      {projects.map((project) => (
                        <option key={project.project_id} value={project.project_id}>{project.project_name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Trạng thái</label>
                    <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Task['status'] })}>
                      <option value="Todo">Todo</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Done">Done</option>
                      <option value="Blocked">Blocked</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label>Mô tả</label>
                  <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Mô tả ngắn về công việc" />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Giờ ước tính</label>
                    <input type="number" value={form.estimate_hours} onChange={(e) => setForm({ ...form, estimate_hours: e.target.value })} min="0" placeholder="VD: 8" />
                  </div>
                  <div className="form-group">
                    <label>Ngày bắt đầu</label>
                    <input type="date" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label>Ngày kết thúc</label>
                    <input type="date" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} required />
                  </div>
                </div>

                <div className="modal-actions">
                  <Button label="Hủy" type="warning" nativeType="button" onClick={closeForm} disabled={loading} />
                  <Button label={loading ? 'Đang lưu...' : 'Lưu'} type="primary" disabled={loading} />
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default TaskPage;
