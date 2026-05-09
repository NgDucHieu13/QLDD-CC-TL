import React, { FormEvent, useState } from 'react';
import MainLayout from '../components/layout/main';
import Button from '../components/ui/Button';
import { usePayrollRuns } from '../hook/usePayrollRuns';
import { usePayrollPolicies } from '../hook/usePayrollPolicies';
import { PayrollRun } from '../types/payroll';
import '../css/Employee.css';

const emptyForm = { payroll_run_id: '', run_name: '', period_from: '', period_to: '', status: 'Draft', policy_id: '', locked_at: '' };

const PayrollRunPage: React.FC = () => {
  const { runs, loading, error, createRun, updateRun, deleteRun } = usePayrollRuns();
  const { policies } = usePayrollPolicies();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');

  const openCreate = () => { setEditingId(null); setForm(emptyForm); setFormError(''); setShowForm(true); };
  const openEdit = (run: PayrollRun) => { setEditingId(run.payroll_run_id); setForm({ payroll_run_id: String(run.payroll_run_id), run_name: run.run_name, period_from: run.period_from, period_to: run.period_to, status: run.status, policy_id: String(run.policy_id), locked_at: run.locked_at || '' }); setFormError(''); setShowForm(true); };
  const closeForm = () => { setShowForm(false); setEditingId(null); setForm(emptyForm); setFormError(''); };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault(); setFormError('');
    if (!form.run_name.trim() || !form.period_from || !form.period_to || !Number(form.policy_id)) { setFormError('Vui lòng nhập đầy đủ thông tin kỳ lương'); return; }
    const payload = { payroll_run_id: Number(form.payroll_run_id), run_name: form.run_name.trim(), period_from: form.period_from, period_to: form.period_to, status: form.status, policy_id: Number(form.policy_id), locked_at: form.locked_at || null };
    if (!payload.payroll_run_id && editingId === null) { setFormError('Vui lòng nhập mã kỳ lương'); return; }
    const ok = editingId !== null ? await updateRun(editingId, payload) : await createRun(payload);
    if (ok) closeForm();
  };

  const statusClass = (status: string) => `status-badge ${status.toLowerCase().replace(/\s+/g, '-')}`;

  return (
    <MainLayout><div className="page-content"><div className="table-card project-card">
      <div className="page-header project-header"><div><span className="project-eyebrow">Payroll</span><h2>Kỳ lương</h2><p className="project-subtitle">Quản lý các kỳ chốt lương theo chính sách áp dụng.</p></div><div className="header-actions"><Button label="+ Tạo kỳ lương" type="primary" onClick={openCreate} disabled={loading} /></div></div>
      {error && <p className="page-error">{error}</p>}
      {loading ? <p className="loading-text">Đang tải kỳ lương...</p> : <><div className="project-summary"><div><strong>{runs.length}</strong><span>Tổng kỳ lương</span></div><div><strong>{runs.filter((r) => r.status === 'Locked').length}</strong><span>Đã khóa</span></div><div><strong>{runs.filter((r) => r.status !== 'Locked').length}</strong><span>Đang xử lý</span></div></div>
      <div className="table-responsive"><table className="emp-table project-table"><thead><tr><th>Mã</th><th>Tên kỳ</th><th>Từ ngày</th><th>Đến ngày</th><th>Trạng thái</th><th>Chính sách</th><th>Locked at</th><th className="text-center">Thao tác</th></tr></thead><tbody>{runs.map((run) => <tr key={run.payroll_run_id}><td><span className="project-id">#{run.payroll_run_id}</span></td><td>{run.run_name}</td><td>{run.period_from}</td><td>{run.period_to}</td><td><span className={statusClass(run.status)}>{run.status}</span></td><td>#{run.policy_id}</td><td>{run.locked_at || '-'}</td><td className="text-center"><div className="project-actions compact-actions"><Button label="Sửa" type="success" className="btn-compact" onClick={() => openEdit(run)} /><Button label="Xóa" type="danger" className="btn-compact" onClick={() => deleteRun(run.payroll_run_id)} /></div></td></tr>)}{runs.length === 0 && <tr><td colSpan={8} className="empty-row">Không có kỳ lương nào.</td></tr>}</tbody></table></div></>}
    </div>
    {showForm && <div className="modal-overlay" onClick={closeForm}><div className="modal-content" onClick={(e) => e.stopPropagation()}><div className="modal-header"><h3>{editingId !== null ? 'Sửa kỳ lương' : 'Tạo kỳ lương'}</h3><button className="modal-close" onClick={closeForm}>×</button></div><form onSubmit={handleSubmit} className="project-form">{formError && <p className="form-error">{formError}</p>}<div className="form-row"><div className="form-group"><label>Mã kỳ lương</label><input type="number" value={form.payroll_run_id} onChange={(e) => setForm({ ...form, payroll_run_id: e.target.value })} disabled={editingId !== null} required={editingId === null} /></div><div className="form-group"><label>Tên kỳ lương</label><input value={form.run_name} onChange={(e) => setForm({ ...form, run_name: e.target.value })} required /></div></div><div className="form-row"><div className="form-group"><label>Từ ngày</label><input type="date" value={form.period_from} onChange={(e) => setForm({ ...form, period_from: e.target.value })} required /></div><div className="form-group"><label>Đến ngày</label><input type="date" value={form.period_to} onChange={(e) => setForm({ ...form, period_to: e.target.value })} required /></div></div><div className="form-row"><div className="form-group"><label>Trạng thái</label><select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="Draft">Draft</option><option value="Processing">Processing</option><option value="Locked">Locked</option></select></div><div className="form-group"><label>Chính sách</label><select value={form.policy_id} onChange={(e) => setForm({ ...form, policy_id: e.target.value })} required><option value="">Chọn chính sách</option>{policies.map((policy) => <option key={policy.policy_id} value={policy.policy_id}>{policy.policy_name}</option>)}</select></div></div><div className="form-group"><label>Locked at</label><input type="datetime-local" value={form.locked_at} onChange={(e) => setForm({ ...form, locked_at: e.target.value })} /></div><div className="modal-actions"><Button label="Hủy" type="warning" nativeType="button" onClick={closeForm} disabled={loading} /><Button label={loading ? 'Đang lưu...' : 'Lưu'} type="primary" disabled={loading} /></div></form></div></div>}
    </div></MainLayout>
  );
};

export default PayrollRunPage;
