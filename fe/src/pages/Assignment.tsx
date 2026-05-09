import React, { FormEvent, useEffect, useMemo, useState } from 'react';
import MainLayout from '../components/layout/main';
import Button from '../components/ui/Button';
import { useAssignments } from '../hook/useAssignments';
import { useTasks } from '../hook/useTasks';
import { userService } from '../services/userService';
import { authService } from '../services/authService';
import { Assignment } from '../types/assignment';
import { User } from '../types/employee';
import '../css/Employee.css';

const emptyForm = {
  assignment_id: '',
  id_user: '',
  task_id: '',
  assigned_date: '',
  end_date: '',
  status: 'Đang làm' as Assignment['status'],
};

const PAGE_SIZE = 6;

const AssignmentPage: React.FC = () => {
  const { assignments, loading, error, createAssignment, updateAssignment, deleteAssignment } = useAssignments();
  const { tasks } = useTasks();
  const user = authService.getCurrentUser();
  const isAdmin = user?.role === 'Admin';

  const [availableUsers, setAvailableUsers] = useState<User[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(assignments.length / PAGE_SIZE));
  const paginatedAssignments = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return assignments.slice(start, start + PAGE_SIZE);
  }, [assignments, currentPage]);
  const pageStart = assignments.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const pageEnd = Math.min(currentPage * PAGE_SIZE, assignments.length);
  const busyUserIds = useMemo(() => {
    return new Set(assignments.filter((a) => a.status === 'Đang làm').map((a) => a.id_user));
  }, [assignments]);

  const selectableUsers = useMemo(() => {
    if (isAdmin) return availableUsers;
    const filtered = availableUsers.filter((u) => !busyUserIds.has(u.id_user));
    if (editingId !== null && form.id_user) {
      const currentId = Number(form.id_user);
      if (!filtered.some((u) => u.id_user === currentId)) {
        const current = availableUsers.find((u) => u.id_user === currentId);
        if (current) {
          return [...filtered, current];
        }
        const fromAssignment = assignments.find((a) => a.id_user === currentId);
        if (fromAssignment?.full_name) {
          return [...filtered, { id_user: currentId, full_name: fromAssignment.full_name, email: '', phone: '' } as User];
        }
      }
    }
    return filtered;
  }, [availableUsers, assignments, busyUserIds, editingId, form.id_user, isAdmin]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  useEffect(() => {
    const loadAvailableUsers = async () => {
      try {
        const data = isAdmin ? await userService.getAll() : await userService.getAvailable();
        setAvailableUsers(data);
      } catch {
        setAvailableUsers([]);
      }
    };

    loadAvailableUsers();
  }, [isAdmin]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormError('');
    setShowForm(true);
  };

  const openEdit = (assignment: Assignment) => {
    setEditingId(assignment.assignment_id);
    setForm({
      assignment_id: String(assignment.assignment_id),
      id_user: String(assignment.id_user),
      task_id: String(assignment.task_id),
      assigned_date: assignment.assigned_date,
      end_date: assignment.end_date,
      status: assignment.status,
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

    if (!Number(form.id_user)) {
      setFormError('Vui lòng chọn nhân viên');
      return;
    }
    if (!Number(form.task_id)) {
      setFormError('Vui lòng chọn task');
      return;
    }
    if (!form.assigned_date || !form.end_date) {
      setFormError('Vui lòng chọn ngày phân công và ngày kết thúc');
      return;
    }

    const payload = {
      id_user: Number(form.id_user),
      task_id: Number(form.task_id),
      assigned_date: form.assigned_date,
      end_date: form.end_date,
      status: form.status,
    };

    let ok: boolean;
    if (editingId !== null) {
      ok = await updateAssignment(editingId, payload);
    } else {
      const assignmentId = Number(form.assignment_id);
      if (!assignmentId) {
        setFormError('Vui lòng nhập mã phân công');
        return;
      }
      ok = await createAssignment({ ...payload, assignment_id: assignmentId });
    }

    if (ok) {
      closeForm();
      try {
        const data = isAdmin ? await userService.getAll() : await userService.getAvailable();
        setAvailableUsers(data);
      } catch {
        setAvailableUsers([]);
      }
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
              <span className="project-eyebrow">Quản lý phân công</span>
              <h2>Danh sách phân công</h2>
              <p className="project-subtitle">Admin toàn quyền phân công, PM chỉ phân nhân viên rảnh vào task thuộc dự án của mình.</p>
            </div>
            <div className="header-actions">
              <Button label="+ Tạo phân công" type="primary" onClick={openCreate} disabled={loading} />
            </div>
          </div>

          {error && <p className="page-error">{error}</p>}

          {loading ? (
            <p className="loading-text">Đang tải dữ liệu phân công...</p>
          ) : (
            <>
              <div className="project-summary">
                <div><strong>{assignments.length}</strong><span>Tổng phân công</span></div>
                <div><strong>{assignments.filter((item) => item.status === 'Đang làm').length}</strong><span>Đang làm</span></div>
                <div><strong>{assignments.filter((item) => item.status === 'Hoàn thành').length}</strong><span>Hoàn thành</span></div>
              </div>

              <div className="table-responsive">
                <table className="emp-table project-table">
                  <thead>
                    <tr>
                      <th>Mã PC</th>
                      <th>Nhân viên</th>
                      <th>Task</th>
                      <th>Dự án</th>
                      <th>Ngày phân công</th>
                      <th>Ngày kết thúc</th>
                      <th>Trạng thái</th>
                      <th className="text-center">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedAssignments.map((assignment) => (
                      <tr key={assignment.assignment_id}>
                        <td><span className="project-id">#{assignment.assignment_id}</span></td>
                        <td>{assignment.full_name || `User #${assignment.id_user}`}</td>
                        <td>{assignment.task_name || `Task #${assignment.task_id}`}</td>
                        <td>{assignment.project_name || (assignment.project_id ? `Dự án #${assignment.project_id}` : '-')}</td>
                        <td>{assignment.assigned_date}</td>
                        <td>{assignment.end_date}</td>
                        <td><span className={statusClass(assignment.status)}>{assignment.status}</span></td>
                        <td className="text-center">
                          <div className="project-actions compact-actions">
                            <Button label="Sửa" type="success" className="btn-compact" onClick={() => openEdit(assignment)} disabled={loading} />
                            <Button label="Xóa" type="danger" className="btn-compact" onClick={() => deleteAssignment(assignment.assignment_id)} disabled={loading} />
                          </div>
                        </td>
                      </tr>
                    ))}
                    {assignments.length === 0 && (
                      <tr>
                        <td colSpan={8} className="empty-row">Không có phân công nào.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {assignments.length > 0 && (
                <div className="pagination project-pagination">
                  <span>Hiển thị {pageStart}-{pageEnd} / {assignments.length}</span>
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
                <h3>{editingId !== null ? 'Chỉnh sửa phân công' : 'Tạo phân công mới'}</h3>
                <button className="modal-close" onClick={closeForm}>×</button>
              </div>

              <form onSubmit={handleSubmit} className="project-form">
                {formError && <p className="form-error">{formError}</p>}

                <div className="form-row">
                  <div className="form-group">
                    <label>Mã phân công</label>
                    <input type="number" value={form.assignment_id} onChange={(e) => setForm({ ...form, assignment_id: e.target.value })} disabled={editingId !== null} required={editingId === null} placeholder="VD: 501" />
                  </div>
                  <div className="form-group">
                    <label>Trạng thái</label>
                    <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Assignment['status'] })}>
                      <option value="Đang làm">Đang làm</option>
                      <option value="Hoàn thành">Hoàn thành</option>
                      <option value="Đã chuyển">Đã chuyển</option>
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Nhân viên</label>
                    <select value={form.id_user} onChange={(e) => setForm({ ...form, id_user: e.target.value })} required>
                      <option value="">Chọn nhân viên</option>
                      {selectableUsers.map((item) => (
                        <option key={item.id_user} value={item.id_user}>{item.full_name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Task</label>
                    <select value={form.task_id} onChange={(e) => setForm({ ...form, task_id: e.target.value })} required>
                      <option value="">Chọn task</option>
                      {tasks.map((task) => (
                        <option key={task.task_id} value={task.task_id}>{task.task_name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Ngày phân công</label>
                    <input type="date" value={form.assigned_date} onChange={(e) => setForm({ ...form, assigned_date: e.target.value })} required />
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

export default AssignmentPage;
