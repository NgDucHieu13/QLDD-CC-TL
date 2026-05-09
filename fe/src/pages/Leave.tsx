import React, { FormEvent, useEffect, useMemo, useState } from 'react';
import MainLayout from '../components/layout/main';
import Button from '../components/ui/Button';
import { useLeaves } from '../hook/useLeaves';
import { userService } from '../services/userService';
import { authService } from '../services/authService';
import { Leave } from '../types/leave';
import { User } from '../types/employee';
import '../css/Employee.css';

const emptyForm = {
  leave_id: '',
  id_user: '',
  leave_type: '',
  from_date: '',
  to_date: '',
  leave_hours: '',
  status: 'Pending',
  approved_by: '',
  reason: '',
};

const PAGE_SIZE = 6;

const LeavePage: React.FC = () => {
  const user = authService.getCurrentUser();
  const isEmployee = user?.role === 'Employee';
  const isApprover = user?.role === 'Admin' || user?.role === 'PM';
  const { leaves, loading, error, createLeave, updateLeave, deleteLeave, approveLeave } = useLeaves(isEmployee);

  const [users, setUsers] = useState<User[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');
  const [filterUser, setFilterUser] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterFromDate, setFilterFromDate] = useState('');
  const [filterToDate, setFilterToDate] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const data = await userService.getAll();
        setUsers(data);
      } catch {
        setUsers([]);
      }
    };

    if (!isEmployee) {
      loadUsers();
    }
  }, [isEmployee]);

  const filteredLeaves = useMemo(() => {
    return leaves.filter((leave) => {
      const byUser = !filterUser || leave.id_user === Number(filterUser);
      const byStatus = !filterStatus || leave.status === filterStatus;
      const byFrom = !filterFromDate || leave.from_date >= filterFromDate;
      const byTo = !filterToDate || leave.to_date <= filterToDate;
      return byUser && byStatus && byFrom && byTo;
    });
  }, [filterFromDate, filterStatus, filterToDate, filterUser, leaves]);

  const totalPages = Math.max(1, Math.ceil(filteredLeaves.length / PAGE_SIZE));
  const paginatedLeaves = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredLeaves.slice(start, start + PAGE_SIZE);
  }, [currentPage, filteredLeaves]);
  const pageStart = filteredLeaves.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const pageEnd = Math.min(currentPage * PAGE_SIZE, filteredLeaves.length);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filterFromDate, filterStatus, filterToDate, filterUser]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...emptyForm, id_user: isEmployee && user ? String(user.id) : '' });
    setFormError('');
    setShowForm(true);
  };

  const openEdit = (leave: Leave) => {
    setEditingId(leave.leave_id);
    setForm({
      leave_id: String(leave.leave_id),
      id_user: String(leave.id_user),
      leave_type: leave.leave_type,
      from_date: leave.from_date,
      to_date: leave.to_date,
      leave_hours: String(leave.leave_hours),
      status: leave.status,
      approved_by: leave.approved_by ? String(leave.approved_by) : '',
      reason: leave.reason || '',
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

    const employeeId = isEmployee && user ? user.id : Number(form.id_user);
    const leaveHours = Number(form.leave_hours);

    if (!employeeId) {
      setFormError('Vui lòng chọn nhân viên');
      return;
    }
    if (!form.leave_type.trim()) {
      setFormError('Vui lòng nhập loại nghỉ phép');
      return;
    }
    if (!form.from_date || !form.to_date) {
      setFormError('Vui lòng chọn từ ngày và đến ngày');
      return;
    }
    if (!leaveHours || leaveHours <= 0) {
      setFormError('Số giờ nghỉ phải lớn hơn 0');
      return;
    }

    const payload = {
      leave_id: Number(form.leave_id),
      id_user: employeeId,
      leave_type: form.leave_type.trim(),
      from_date: form.from_date,
      to_date: form.to_date,
      leave_hours: leaveHours,
      status: form.status,
      approved_by: form.approved_by ? Number(form.approved_by) : null,
      reason: form.reason.trim(),
    };

    let ok: boolean;
    if (editingId !== null) {
      ok = await updateLeave(editingId, payload);
    } else {
      if (!payload.leave_id) {
        setFormError('Vui lòng nhập mã đơn nghỉ phép');
        return;
      }
      ok = await createLeave(payload);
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

  return (
    <MainLayout>
      <div className="page-content">
        <div className="table-card project-card">
          <div className="page-header project-header">
            <div>
              <span className="project-eyebrow">Quản lý nghỉ phép</span>
              <h2>{isEmployee ? 'Đơn nghỉ phép của tôi' : 'Danh sách đơn nghỉ phép'}</h2>
              <p className="project-subtitle">Theo dõi, tạo, chỉnh sửa và duyệt đơn nghỉ phép theo quyền tài khoản.</p>
            </div>
            <div className="header-actions">
              <Button label="+ Tạo đơn nghỉ phép" type="primary" onClick={openCreate} disabled={loading} />
            </div>
          </div>

          {error && <p className="page-error">{error}</p>}

          {loading ? (
            <p className="loading-text">Đang tải dữ liệu nghỉ phép...</p>
          ) : (
            <>
              <div className="project-summary">
                <div><strong>{filteredLeaves.length}</strong><span>Tổng đơn</span></div>
                <div><strong>{filteredLeaves.filter((item) => item.status === 'Pending').length}</strong><span>Chờ duyệt</span></div>
                <div><strong>{filteredLeaves.filter((item) => item.status === 'Approved').length}</strong><span>Đã duyệt</span></div>
              </div>

              <div className="project-filters">
                {!isEmployee && (
                  <select value={filterUser} onChange={(e) => setFilterUser(e.target.value)}>
                    <option value="">Tất cả nhân viên</option>
                    {users.map((item) => (
                      <option key={item.id_user} value={item.id_user}>{item.full_name}</option>
                    ))}
                  </select>
                )}
                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                  <option value="">Tất cả trạng thái</option>
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                </select>
                <input type="date" value={filterFromDate} onChange={(e) => setFilterFromDate(e.target.value)} />
                <input type="date" value={filterToDate} onChange={(e) => setFilterToDate(e.target.value)} />
              </div>

              <div className="table-responsive">
                <table className="emp-table project-table">
                  <thead>
                    <tr>
                      <th>Mã đơn</th>
                      <th>Nhân viên</th>
                      <th>Loại nghỉ</th>
                      <th>Từ ngày</th>
                      <th>Đến ngày</th>
                      <th>Số giờ</th>
                      <th>Lý do</th>
                      <th>Trạng thái</th>
                      <th>Người duyệt</th>
                      <th className="text-center">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedLeaves.map((leave) => (
                      <tr key={leave.leave_id}>
                        <td><span className="project-id">#{leave.leave_id}</span></td>
                        <td>{leave.employee_name || `User #${leave.id_user}`}</td>
                        <td>{leave.leave_type}</td>
                        <td>{leave.from_date}</td>
                        <td>{leave.to_date}</td>
                        <td>{leave.leave_hours}</td>
                        <td>{leave.reason || '-'}</td>
                        <td><span className={statusClass(leave.status)}>{leave.status}</span></td>
                        <td>{leave.approver_name || (leave.approved_by ? `User #${leave.approved_by}` : '-')}</td>
                        <td className="text-center">
                          <div className="project-actions compact-actions">
                            <Button label="Sửa" type="success" className="btn-compact" onClick={() => openEdit(leave)} disabled={loading} />
                            <Button label="Xóa" type="danger" className="btn-compact" onClick={() => deleteLeave(leave.leave_id)} disabled={loading} />
                            {isApprover && leave.status !== 'Approved' && (
                              <Button label="Duyệt" type="primary" className="btn-compact" onClick={() => approveLeave(leave.leave_id)} disabled={loading} />
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredLeaves.length === 0 && (
                      <tr>
                        <td colSpan={10} className="empty-row">Không có đơn nghỉ phép nào.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {filteredLeaves.length > 0 && (
                <div className="pagination project-pagination">
                  <span>Hiển thị {pageStart}-{pageEnd} / {filteredLeaves.length}</span>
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
                <h3>{editingId !== null ? 'Chỉnh sửa đơn nghỉ phép' : 'Tạo đơn nghỉ phép mới'}</h3>
                <button className="modal-close" onClick={closeForm}>×</button>
              </div>

              <form onSubmit={handleSubmit} className="project-form">
                {formError && <p className="form-error">{formError}</p>}

                <div className="form-row">
                  <div className="form-group">
                    <label>Mã đơn nghỉ phép</label>
                    <input type="number" value={form.leave_id} onChange={(e) => setForm({ ...form, leave_id: e.target.value })} disabled={editingId !== null} required={editingId === null} placeholder="VD: 701" />
                  </div>
                  <div className="form-group">
                    <label>Trạng thái</label>
                    <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} disabled={isEmployee}>
                      <option value="Pending">Pending</option>
                      <option value="Approved">Approved</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Nhân viên</label>
                    {isEmployee ? (
                      <input value={user?.fullName || user?.username || ''} disabled />
                    ) : (
                      <select value={form.id_user} onChange={(e) => setForm({ ...form, id_user: e.target.value })} required>
                        <option value="">Chọn nhân viên</option>
                        {users.map((item) => (
                          <option key={item.id_user} value={item.id_user}>{item.full_name}</option>
                        ))}
                      </select>
                    )}
                  </div>
                  <div className="form-group">
                    <label>Loại nghỉ phép</label>
                    <input value={form.leave_type} onChange={(e) => setForm({ ...form, leave_type: e.target.value })} required placeholder="VD: Nghỉ phép năm" />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Từ ngày</label>
                    <input type="date" value={form.from_date} onChange={(e) => setForm({ ...form, from_date: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label>Đến ngày</label>
                    <input type="date" value={form.to_date} onChange={(e) => setForm({ ...form, to_date: e.target.value })} required />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Số giờ nghỉ</label>
                    <input type="number" min="0" step="0.5" value={form.leave_hours} onChange={(e) => setForm({ ...form, leave_hours: e.target.value })} required placeholder="VD: 8" />
                  </div>
                  <div className="form-group">
                    <label>Người duyệt</label>
                    <input type="number" value={form.approved_by} onChange={(e) => setForm({ ...form, approved_by: e.target.value })} disabled={isEmployee} placeholder="ID người duyệt" />
                  </div>
                </div>

                <div className="form-group">
                  <label>Lý do</label>
                  <textarea value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} rows={3} placeholder="Nhập lý do nghỉ phép" />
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

export default LeavePage;
