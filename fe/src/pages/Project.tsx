import React, { useEffect, useMemo, useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import MainLayout from '../components/layout/main';
import Button from '../components/ui/Button';
import { useProjects } from '../hook/useProjects';
import { authService } from '../services/authService';
import { Project } from '../types/project';
import '../css/Employee.css';

const emptyForm = {
  project_id: '',
  project_name: '',
  description: '',
  pm_id: '',
  start_date: '',
  end_date: '',
  status: 'Planning' as Project['status'],
};

const PAGE_SIZE = 5;

const ProjectPage: React.FC = () => {
  const { projects, loading, error, createProject, updateProject, deleteProject, searchProjects, loadProjects } = useProjects();
  const navigate = useNavigate();
  const user = authService.getCurrentUser();
  const isAdmin = user?.role === 'Admin';
  const isPm = user?.role === 'PM';
  const canEdit = isAdmin || isPm;

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(projects.length / PAGE_SIZE));
  const paginatedProjects = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return projects.slice(start, start + PAGE_SIZE);
  }, [projects, currentPage]);
  const pageStart = projects.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const pageEnd = Math.min(currentPage * PAGE_SIZE, projects.length);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormError('');
    setShowForm(true);
  };

  const openEdit = (p: Project) => {
    setEditingId(p.project_id);
    setForm({
      project_id: String(p.project_id),
      project_name: p.project_name,
      description: p.description,
      pm_id: String(p.pm_id),
      start_date: p.start_date,
      end_date: p.end_date,
      status: p.status,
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

    if (!form.project_name.trim()) {
      setFormError('Vui lòng nhập tên dự án');
      return;
    }
    if (!form.start_date || !form.end_date) {
      setFormError('Vui lòng chọn ngày bắt đầu và kết thúc');
      return;
    }

    const payload = {
      project_name: form.project_name.trim(),
      description: form.description.trim(),
      pm_id: Number(form.pm_id) || (user?.id ?? 0),
      start_date: form.start_date,
      end_date: form.end_date,
      status: form.status,
    };

    let ok: boolean;
    if (editingId !== null) {
      ok = await updateProject(editingId, payload);
    } else {
      const pid = Number(form.project_id);
      if (!pid) {
        setFormError('Vui lòng nhập mã dự án');
        return;
      }
      ok = await createProject({ ...payload, project_id: pid });
    }

    if (ok) {
      closeForm();
    }
  };

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    if (search.trim()) {
      searchProjects(search.trim());
    } else {
      loadProjects();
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
              <span className="project-eyebrow">Quản lý dự án</span>
              <h2>Danh sách dự án</h2>
              <p className="project-subtitle">Theo dõi tiến độ, thời gian và người quản lý của từng dự án.</p>
            </div>
            <div className="header-actions">
              <form onSubmit={handleSearch} className="search-form project-search">
                <input
                  type="text"
                  placeholder="Tìm kiếm dự án..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <Button label="Tìm" type="primary" disabled={loading} />
              </form>
              {canEdit && <Button label="+ Tạo dự án" type="primary" onClick={openCreate} disabled={loading} />}
            </div>
          </div>

          {error && <p className="page-error">{error}</p>}

          {loading ? (
            <p className="loading-text">Đang tải dữ liệu dự án...</p>
          ) : (
            <>
              <div className="project-summary">
                <div>
                  <strong>{projects.length}</strong>
                  <span>Tổng dự án</span>
                </div>
                <div>
                  <strong>{projects.filter((p) => p.status === 'In Progress').length}</strong>
                  <span>Đang thực hiện</span>
                </div>
                <div>
                  <strong>{projects.filter((p) => p.status === 'Completed').length}</strong>
                  <span>Hoàn thành</span>
                </div>
              </div>

              <div className="table-responsive">
                <table className="emp-table project-table">
                  <thead>
                    <tr>
                      <th>Mã DA</th>
                      <th>Tên dự án</th>
                      <th>Mô tả</th>
                      <th>PM ID</th>
                      <th>Ngày bắt đầu</th>
                      <th>Ngày kết thúc</th>
                      <th>Trạng thái</th>
                      <th className="text-center">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedProjects.map((p) => (
                      <tr key={p.project_id}>
                        <td><span className="project-id">#{p.project_id}</span></td>
                        <td><strong>{p.project_name}</strong></td>
                        <td className="project-description">{p.description}</td>
                        <td>User #{p.pm_id}</td>
                        <td>{p.start_date}</td>
                        <td>{p.end_date}</td>
                        <td>
                          <span className={statusClass(p.status)}>{p.status}</span>
                        </td>
                        <td className="text-center">
                          <div className="project-actions">
                            <Button label="Công việc" type="primary" className="btn-compact btn-soft-blue" onClick={() => navigate(`/tasks?projectId=${p.project_id}`)} disabled={loading} />
                            {canEdit && (
                              <Button label="Sửa" type="success" className="btn-compact btn-soft-green" onClick={() => openEdit(p)} disabled={loading} />
                            )}
                            {canEdit && (
                              <Button label="Xóa" type="danger" className="btn-compact btn-soft-red" onClick={() => deleteProject(p.project_id)} disabled={loading} />
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                    {projects.length === 0 && (
                      <tr>
                        <td colSpan={8} className="empty-row">
                          Không có dự án nào.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {projects.length > 0 && (
                <div className="pagination project-pagination">
                  <span>
                    Hiển thị {pageStart}-{pageEnd} / {projects.length}
                  </span>
                  <div className="pagination-controls">
                    <button onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 1}>
                      Trước
                    </button>
                    {Array.from({ length: totalPages }, (_, index) => (
                      <button
                        key={index + 1}
                        className={currentPage === index + 1 ? 'active' : ''}
                        onClick={() => goToPage(index + 1)}
                      >
                        {index + 1}
                      </button>
                    ))}
                    <button onClick={() => goToPage(currentPage + 1)} disabled={currentPage === totalPages}>
                      Sau
                    </button>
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
                <h3>{editingId !== null ? 'Chỉnh sửa dự án' : 'Tạo dự án mới'}</h3>
                <button className="modal-close" onClick={closeForm}>×</button>
              </div>

              <form onSubmit={handleSubmit} className="project-form">
                {formError && <p className="form-error">{formError}</p>}

                <div className="form-row">
                  <div className="form-group">
                    <label>Mã dự án</label>
                    <input
                      type="number"
                      value={form.project_id}
                      onChange={(e) => setForm({ ...form, project_id: e.target.value })}
                      disabled={editingId !== null}
                      required={editingId === null}
                      placeholder="VD: 101"
                    />
                  </div>
                  <div className="form-group">
                    <label>Tên dự án</label>
                    <input
                      type="text"
                      value={form.project_name}
                      onChange={(e) => setForm({ ...form, project_name: e.target.value })}
                      required
                      placeholder="Nhập tên dự án"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Mô tả</label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Mô tả ngắn về dự án"
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>PM ID</label>
                    <input
                      type="number"
                      value={form.pm_id}
                      onChange={(e) => setForm({ ...form, pm_id: e.target.value })}
                      placeholder="ID người quản lý"
                    />
                  </div>
                  <div className="form-group">
                    <label>Trạng thái</label>
                    <select
                      value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value as Project['status'] })}
                    >
                      <option value="Planning">Planning</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                      <option value="On Hold">On Hold</option>
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Ngày bắt đầu</label>
                    <input
                      type="date"
                      value={form.start_date}
                      onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Ngày kết thúc</label>
                    <input
                      type="date"
                      value={form.end_date}
                      onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                      required
                    />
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

export default ProjectPage;