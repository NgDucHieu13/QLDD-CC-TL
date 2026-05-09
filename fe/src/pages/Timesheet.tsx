import React, { FormEvent, useEffect, useMemo, useState } from 'react';
import MainLayout from '../components/layout/main';
import Button from '../components/ui/Button';
import { useTimesheets } from '../hook/useTimesheets';
import { useTasks } from '../hook/useTasks';
import { authService } from '../services/authService';
import { userService } from '../services/userService';
import { Timesheet } from '../types/timesheet';
import { User } from '../types/employee';
import '../css/Employee.css';

const emptyForm = {
  timesheet_id: '',
  id_user: '',
  task_id: '',
  work_date: new Date().toISOString().split('T')[0],
  work_hours: '',
  status: 'Pending' as Timesheet['status'],
};

const PAGE_SIZE = 6;

const TimesheetPage: React.FC = () => {
  const { timesheets, loading, error, createTimesheet, updateTimesheet, deleteTimesheet, approveTimesheet } = useTimesheets();
  const { tasks } = useTasks();
  const user = authService.getCurrentUser();
  const isAdmin = user?.role === 'Admin';
  const isPm = user?.role === 'PM';
  const canApprove = isAdmin || isPm;

  const [availableUsers, setAvailableUsers] = useState<User[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(timesheets.length / PAGE_SIZE));
  const paginatedTimesheets = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return timesheets.slice(start, start + PAGE_SIZE);
  }, [timesheets, currentPage]);
  const pageStart = timesheets.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const pageEnd = Math.min(currentPage * PAGE_SIZE, timesheets.length);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  useEffect(() => {
    if (isAdmin) {
      userService.getAll().then(setAvailableUsers).catch(() => setAvailableUsers([]));
    }
  }, [isAdmin]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormError('');
    setShowForm(true);
  };

  const openEdit = (ts: Timesheet) => {
    setEditingId(ts.timesheet_id);
    setForm({
      timesheet_id: String(ts.timesheet_id),
      id_user: String(ts.id_user || ''),
      task_id: String(ts.task_id),
      work_date: ts.work_date,
      work_hours: String(ts.work_hours),
      status: ts.status,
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

    if (!Number(form.task_id)) {
      setFormError('Vui lòng chọn công việc');
      return;
    }
    if (!form.work_date) {
      setFormError('Vui lòng chọn ngày làm việc');
      return;
    }
    const hours = Number(form.work_hours);
    if (hours <= 0 || hours > 24) {
      setFormError('Số giờ làm việc phải từ 0.1 đến 24');
      return;
    }

    const payload: any = {
      task_id: Number(form.task_id),
      work_date: form.work_date,
      work_hours: hours,
      status: form.status,
    };

    if (isAdmin && form.id_user) {
      payload.id_user = Number(form.id_user);
    }

    let ok: boolean;
    if (editingId !== null) {
      ok = await updateTimesheet(editingId, payload);
    } else {
      const tsId = Number(form.timesheet_id);
      if (!tsId) {
        setFormError('Vui lòng nhập mã chấm công');
        return;
      }
      ok = await createTimesheet({ ...payload, timesheet_id: tsId });
    }

    if (ok) {
      closeForm();
    }
  };

  const statusClass = (status: string) => {
    const s = status.toLowerCase().replace(/\s+/g, '-');
    return `status-badge ${s}`;
  };

  const goToPage = (page: number) => {
    setCurrentPage(Math.min(Math.max(page, 1), totalPages));
  };

  const handleApprove = async (id: number) => {
    if (!window.confirm('Duyệt bản ghi chấm công này?')) return;
    await approveTimesheet(id);
  };

  const isLocked = (ts: Timesheet) => ts.status === 'Approved';

  return (
    <MainLayout>
      <div className="page-content">
        <div className="table-card project-card">
          <div className="page-header project-header">
            <div>
              <span className="project-eyebrow">Quản lý chấm công</span>
              <h2>Danh sách chấm công</h2>
              <p className="project-subtitle">Ghi nhận thời gian làm việc theo từng task và ngày.</p>
            </div>
            <div className="header-actions">
              <Button label="+ Chấm công" type="primary" onClick={openCreate} disabled={loading} />
            </div>
          </div>

          {error && <p className="page-error">{error}</p>}

          {loading ? (
            <p className="loading-text">Đang tải dữ liệu chấm công...</p>
          ) : (
            <>
              <div className="project-summary">
                <div><strong>{timesheets.length}</strong><span>Tổng bản ghi</span></div>
                <div><strong>{timesheets.filter((ts) => ts.status === 'Pending').length}</strong><span>Chờ duyệt</span></div>
                <div><strong>{timesheets.filter((ts) => ts.status === 'Approved').length}</strong><span>Đã duyệt</span></div>
              </div>

              <div className="table-responsive">
                <table className="emp-table project-table">
                  <thead>
                    <tr>
                      <th>Mã CC</th>
                      {canApprove && <th>Nhân viên</th>}
                      <th>Công việc</th>
                      <th>Ngày làm việc</th>
                      <th>Giờ làm</th>
                      <th>Trạng thái</th>
                      <th className="text-center">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedTimesheets.map((ts) => (
                      <tr key={ts.timesheet_id}>
                        <td><span className="project-id">#{ts.timesheet_id}</span></td>
                        {canApprove && <td>{ts.employee_name || `User #${ts.id_user}`}</td>}
                        <td>{ts.task_name || `Task #${ts.task_id}`}</td>
                        <td>{ts.work_date}</td>
                        <td>{ts.work_hours}h</td>
                        <td><span className={statusClass(ts.status)}>{ts.status}</span></td>
                        <td className="text-center">
                          <div className="project-actions compact-actions">
                            {!isLocked(ts) && (
                              <Button label="Sửa" type="success" className="btn-compact" onClick={() => openEdit(ts)} disabled={loading} />
                            )}
                            {!isLocked(ts) && (
                              <Button label="Xóa" type="danger" className="btn-compact" onClick={() => deleteTimesheet(ts.timesheet_id)} disabled={loading} />
                            )}
                            {canApprove && ts.status === 'Pending' && (
                              <Button label="Duyệt" type="primary" className="btn-compact" onClick={() => handleApprove(ts.timesheet_id)} disabled={loading} />
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                    {timesheets.length === 0 && (
                      <tr>
                        <td colSpan={canApprove ? 7 : 6} className="empty-row">Không có bản ghi chấm công nào.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {timesheets.length > 0 && (
                <div className="pagination project-pagination">
                  <span>Hiển thị {pageStart}-{pageEnd} / {timesheets.length}</span>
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
                <h3>{editingId !== null ? 'Chỉnh sửa chấm công' : 'Tạo chấm công mới'}</h3>
                <button className="modal-close" onClick={closeForm}>×</button>
              </div>

              <form onSubmit={handleSubmit} className="project-form">
                {formError && <p className="form-error">{formError}</p>}

                <div className="form-row">
                  <div className="form-group">
                    <label>Mã chấm công</label>
                    <input type="number" value={form.timesheet_id} onChange={(e) => setForm({ ...form, timesheet_id: e.target.value })} disabled={editingId !== null} required={editingId === null} placeholder="VD: 2001" />
                  </div>
                  <div className="form-group">
                    <label>Số giờ làm việc</label>
                    <input type="number" step="0.1" min="0.1" max="24" value={form.work_hours} onChange={(e) => setForm({ ...form, work_hours: e.target.value })} required placeholder="VD: 8" />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Công việc</label>
                    <select value={form.task_id} onChange={(e) => setForm({ ...form, task_id: e.target.value })} required>
                      <option value="">Chọn công việc</option>
                      {tasks.map((task) => (
                        <option key={task.task_id} value={task.task_id}>{task.task_name} {task.project_name ? `(${task.project_name})` : ''}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Ngày làm việc</label>
                    <input type="date" value={form.work_date} onChange={(e) => setForm({ ...form, work_date: e.target.value })} required />
                  </div>
                </div>

                {isAdmin && (
                  <div className="form-row">
                    <div className="form-group">
                      <label>Nhân viên</label>
                      <select value={form.id_user} onChange={(e) => setForm({ ...form, id_user: e.target.value })} required={isAdmin}>
                        <option value="">Chọn nhân viên</option>
                        {availableUsers.map((u) => (
                          <option key={u.id_user} value={u.id_user}>{u.full_name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Trạng thái</label>
                      <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Timesheet['status'] })}>
                        <option value="Pending">Pending</option>
                        <option value="Approved">Approved</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </div>
                  </div>
                )}

                {!isAdmin && editingId !== null && (
                  <div className="form-group">
                    <label>Trạng thái</label>
                    <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Timesheet['status'] })} disabled>
                      <option value="Pending">Pending</option>
                      <option value="Approved">Approved</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                  </div>
                )}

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

export default TimesheetPage;
