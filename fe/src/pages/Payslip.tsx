import React, { FormEvent, useState } from 'react';
import MainLayout from '../components/layout/main';
import Button from '../components/ui/Button';
import { usePayslips } from '../hook/usePayslips';
import { usePayrollRuns } from '../hook/usePayrollRuns';
import { userService } from '../services/userService';
import { authService } from '../services/authService';
import { Payslip } from '../types/payroll';
import { User } from '../types/employee';
import '../css/Employee.css';

const emptyForm = { payslip_id: '', payroll_run_id: '', id_user: '', total_work_hours: '0', total_ot_hours: '0', total_leave_hours: '0', gross_salary: '0', deductions: '0', net_salary: '0', pdf_path: '' };

const PayslipPage: React.FC = () => {
  const user = authService.getCurrentUser();
  const isAdmin = user?.role === 'Admin';
  const { payslips, loading, error, createPayslip, updatePayslip, deletePayslip } = usePayslips(!isAdmin);
  const { runs } = usePayrollRuns();
  const [users, setUsers] = useState<User[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [detail, setDetail] = useState<Payslip | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');

  React.useEffect(() => { const loadUsers = async () => { try { setUsers(await userService.getAll()); } catch { setUsers([]); } }; if (isAdmin) loadUsers(); }, [isAdmin]);

  const openCreate = () => { setEditingId(null); setForm(emptyForm); setFormError(''); setShowForm(true); };
  const openEdit = (payslip: Payslip) => { setEditingId(payslip.payslip_id); setForm({ payslip_id: String(payslip.payslip_id), payroll_run_id: String(payslip.payroll_run_id), id_user: String(payslip.id_user), total_work_hours: String(payslip.total_work_hours), total_ot_hours: String(payslip.total_ot_hours), total_leave_hours: String(payslip.total_leave_hours), gross_salary: String(payslip.gross_salary), deductions: String(payslip.deductions), net_salary: String(payslip.net_salary), pdf_path: payslip.pdf_path || '' }); setFormError(''); setShowForm(true); };
  const closeForm = () => { setShowForm(false); setEditingId(null); setForm(emptyForm); setFormError(''); };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault(); setFormError('');
    if (!Number(form.payroll_run_id) || !Number(form.id_user)) { setFormError('Vui lòng chọn kỳ lương và nhân viên'); return; }
    const payload = { payslip_id: Number(form.payslip_id), payroll_run_id: Number(form.payroll_run_id), id_user: Number(form.id_user), total_work_hours: Number(form.total_work_hours), total_ot_hours: Number(form.total_ot_hours), total_leave_hours: Number(form.total_leave_hours), gross_salary: Number(form.gross_salary), deductions: Number(form.deductions), net_salary: Number(form.net_salary), pdf_path: form.pdf_path.trim() };
    if (!payload.payslip_id && editingId === null) { setFormError('Vui lòng nhập mã phiếu lương'); return; }
    const ok = editingId !== null ? await updatePayslip(editingId, payload) : await createPayslip(payload);
    if (ok) closeForm();
  };

  return (
    <MainLayout><div className="page-content"><div className="table-card project-card">
      <div className="page-header project-header"><div><span className="project-eyebrow">Payroll</span><h2>{isAdmin ? 'Danh sách phiếu lương' : 'Phiếu lương của tôi'}</h2><p className="project-subtitle">Theo dõi tổng giờ làm, lương gross, khấu trừ và lương net.</p></div>{isAdmin && <div className="header-actions"><Button label="+ Tạo phiếu lương" type="primary" onClick={openCreate} disabled={loading} /></div>}</div>
      {error && <p className="page-error">{error}</p>}
      {loading ? <p className="loading-text">Đang tải phiếu lương...</p> : <><div className="project-summary"><div><strong>{payslips.length}</strong><span>Tổng phiếu</span></div><div><strong>{payslips.reduce((sum, p) => sum + Number(p.net_salary || 0), 0)}</strong><span>Tổng net</span></div></div><div className="table-responsive"><table className="emp-table project-table"><thead><tr><th>Mã</th><th>Kỳ lương</th><th>Nhân viên</th><th>Giờ làm</th><th>OT</th><th>Nghỉ</th><th>Gross</th><th>Khấu trừ</th><th>Net</th><th>PDF</th><th className="text-center">Thao tác</th></tr></thead><tbody>{payslips.map((p) => <tr key={p.payslip_id}><td><span className="project-id">#{p.payslip_id}</span></td><td>#{p.payroll_run_id}</td><td>{users.find((u) => u.id_user === p.id_user)?.full_name || `User #${p.id_user}`}</td><td>{p.total_work_hours}</td><td>{p.total_ot_hours}</td><td>{p.total_leave_hours}</td><td>{p.gross_salary}</td><td>{p.deductions}</td><td>{p.net_salary}</td><td>{p.pdf_path ? <a href={p.pdf_path} target="_blank" rel="noreferrer">PDF</a> : '-'}</td><td className="text-center"><div className="project-actions compact-actions"><Button label="Chi tiết" type="primary" className="btn-compact" onClick={() => setDetail(p)} />{isAdmin && <><Button label="Sửa" type="success" className="btn-compact" onClick={() => openEdit(p)} /><Button label="Xóa" type="danger" className="btn-compact" onClick={() => deletePayslip(p.payslip_id)} /></>}</div></td></tr>)}{payslips.length === 0 && <tr><td colSpan={11} className="empty-row">Không có phiếu lương nào.</td></tr>}</tbody></table></div></>}
    </div>
    {detail && <div className="modal-overlay" onClick={() => setDetail(null)}><div className="modal-content" onClick={(e) => e.stopPropagation()}><div className="modal-header"><h3>Chi tiết phiếu lương #{detail.payslip_id}</h3><button className="modal-close" onClick={() => setDetail(null)}>×</button></div><div className="project-summary"><div><strong>{detail.total_work_hours}</strong><span>Tổng giờ làm</span></div><div><strong>{detail.total_ot_hours}</strong><span>Tổng giờ OT</span></div><div><strong>{detail.total_leave_hours}</strong><span>Tổng giờ nghỉ</span></div><div><strong>{detail.gross_salary}</strong><span>Lương gross</span></div><div><strong>{detail.deductions}</strong><span>Khấu trừ</span></div><div><strong>{detail.net_salary}</strong><span>Lương net</span></div></div></div></div>}
    {showForm && isAdmin && <div className="modal-overlay" onClick={closeForm}><div className="modal-content" onClick={(e) => e.stopPropagation()}><div className="modal-header"><h3>{editingId !== null ? 'Sửa phiếu lương' : 'Tạo phiếu lương'}</h3><button className="modal-close" onClick={closeForm}>×</button></div><form onSubmit={handleSubmit} className="project-form">{formError && <p className="form-error">{formError}</p>}<div className="form-row"><div className="form-group"><label>Mã phiếu lương</label><input type="number" value={form.payslip_id} onChange={(e) => setForm({ ...form, payslip_id: e.target.value })} disabled={editingId !== null} required={editingId === null} /></div><div className="form-group"><label>Kỳ lương</label><select value={form.payroll_run_id} onChange={(e) => setForm({ ...form, payroll_run_id: e.target.value })} required><option value="">Chọn kỳ lương</option>{runs.map((run) => <option key={run.payroll_run_id} value={run.payroll_run_id}>{run.run_name}</option>)}</select></div></div><div className="form-group"><label>Nhân viên</label><select value={form.id_user} onChange={(e) => setForm({ ...form, id_user: e.target.value })} required><option value="">Chọn nhân viên</option>{users.map((item) => <option key={item.id_user} value={item.id_user}>{item.full_name}</option>)}</select></div><div className="form-row"><div className="form-group"><label>Tổng giờ làm</label><input type="number" step="0.5" value={form.total_work_hours} onChange={(e) => setForm({ ...form, total_work_hours: e.target.value })} /></div><div className="form-group"><label>Tổng giờ OT</label><input type="number" step="0.5" value={form.total_ot_hours} onChange={(e) => setForm({ ...form, total_ot_hours: e.target.value })} /></div><div className="form-group"><label>Tổng giờ nghỉ</label><input type="number" step="0.5" value={form.total_leave_hours} onChange={(e) => setForm({ ...form, total_leave_hours: e.target.value })} /></div></div><div className="form-row"><div className="form-group"><label>Lương gross</label><input type="number" value={form.gross_salary} onChange={(e) => setForm({ ...form, gross_salary: e.target.value })} /></div><div className="form-group"><label>Khấu trừ</label><input type="number" value={form.deductions} onChange={(e) => setForm({ ...form, deductions: e.target.value })} /></div><div className="form-group"><label>Lương net</label><input type="number" value={form.net_salary} onChange={(e) => setForm({ ...form, net_salary: e.target.value })} /></div></div><div className="form-group"><label>Đường dẫn PDF</label><input value={form.pdf_path} onChange={(e) => setForm({ ...form, pdf_path: e.target.value })} /></div><div className="modal-actions"><Button label="Hủy" type="warning" nativeType="button" onClick={closeForm} disabled={loading} /><Button label={loading ? 'Đang lưu...' : 'Lưu'} type="primary" disabled={loading} /></div></form></div></div>}
    </div></MainLayout>
  );
};

export default PayslipPage;
