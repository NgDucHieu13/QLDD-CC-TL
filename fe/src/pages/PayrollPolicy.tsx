import React, { FormEvent, useMemo, useState } from 'react';
import MainLayout from '../components/layout/main';
import Button from '../components/ui/Button';
import { usePayrollPolicies } from '../hook/usePayrollPolicies';
import { PayrollPolicy } from '../types/payroll';
import '../css/Employee.css';

const emptyForm = {
  policy_id: '', policy_name: '', hourly_rate: '', ot_multiplier: '', leave_paid_multiplier: '', leave_unpaid_multiplier: '', rounding_rule: '', effective_from: '', effective_to: '', is_active: true,
};

const PayrollPolicyPage: React.FC = () => {
  const { policies, loading, error, createPolicy, updatePolicy, deletePolicy } = usePayrollPolicies();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [detail, setDetail] = useState<PayrollPolicy | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');

  const activeCount = useMemo(() => policies.filter((p) => Boolean(p.is_active)).length, [policies]);

  const openCreate = () => { setEditingId(null); setForm(emptyForm); setFormError(''); setShowForm(true); };
  const openEdit = (policy: PayrollPolicy) => {
    setEditingId(policy.policy_id);
    setForm({
      policy_id: String(policy.policy_id), policy_name: policy.policy_name, hourly_rate: String(policy.hourly_rate), ot_multiplier: String(policy.ot_multiplier),
      leave_paid_multiplier: String(policy.leave_paid_multiplier), leave_unpaid_multiplier: String(policy.leave_unpaid_multiplier), rounding_rule: policy.rounding_rule,
      effective_from: policy.effective_from, effective_to: policy.effective_to, is_active: Boolean(policy.is_active),
    });
    setFormError(''); setShowForm(true);
  };
  const closeForm = () => { setShowForm(false); setEditingId(null); setForm(emptyForm); setFormError(''); };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault(); setFormError('');
    if (!form.policy_name.trim() || !form.effective_from || !form.effective_to) { setFormError('Vui lòng nhập đầy đủ tên và thời gian hiệu lực'); return; }
    const payload = {
      policy_id: Number(form.policy_id), policy_name: form.policy_name.trim(), hourly_rate: Number(form.hourly_rate), ot_multiplier: Number(form.ot_multiplier),
      leave_paid_multiplier: Number(form.leave_paid_multiplier), leave_unpaid_multiplier: Number(form.leave_unpaid_multiplier), rounding_rule: form.rounding_rule.trim(),
      effective_from: form.effective_from, effective_to: form.effective_to, is_active: form.is_active,
    };
    if (!payload.hourly_rate || !payload.ot_multiplier) { setFormError('Vui lòng nhập lương giờ và hệ số OT hợp lệ'); return; }
    const ok = editingId !== null ? await updatePolicy(editingId, payload) : await createPolicy(payload);
    if (ok) closeForm();
  };

  return (
    <MainLayout><div className="page-content"><div className="table-card project-card">
      <div className="page-header project-header"><div><span className="project-eyebrow">Payroll</span><h2>Chính sách lương</h2><p className="project-subtitle">Quản lý chính sách tính lương theo giờ, OT và nghỉ phép.</p></div><div className="header-actions"><Button label="+ Thêm chính sách" type="primary" onClick={openCreate} disabled={loading} /></div></div>
      {error && <p className="page-error">{error}</p>}
      {loading ? <p className="loading-text">Đang tải chính sách lương...</p> : <><div className="project-summary"><div><strong>{policies.length}</strong><span>Tổng chính sách</span></div><div><strong>{activeCount}</strong><span>Đang áp dụng</span></div></div>
      <div className="table-responsive"><table className="emp-table project-table"><thead><tr><th>Mã</th><th>Tên chính sách</th><th>Lương giờ</th><th>OT</th><th>Nghỉ có lương</th><th>Nghỉ không lương</th><th>Hiệu lực</th><th>Trạng thái</th><th className="text-center">Thao tác</th></tr></thead><tbody>
        {policies.map((policy) => <tr key={policy.policy_id}><td><span className="project-id">#{policy.policy_id}</span></td><td>{policy.policy_name}</td><td>{policy.hourly_rate}</td><td>{policy.ot_multiplier}</td><td>{policy.leave_paid_multiplier}</td><td>{policy.leave_unpaid_multiplier}</td><td>{policy.effective_from} - {policy.effective_to}</td><td><span className={Boolean(policy.is_active) ? 'status-badge approved' : 'status-badge pending'}>{Boolean(policy.is_active) ? 'Active' : 'Inactive'}</span></td><td className="text-center"><div className="project-actions compact-actions"><Button label="Chi tiết" type="primary" className="btn-compact" onClick={() => setDetail(policy)} /><Button label="Sửa" type="success" className="btn-compact" onClick={() => openEdit(policy)} /><Button label="Xóa" type="danger" className="btn-compact" onClick={() => deletePolicy(policy.policy_id)} /></div></td></tr>)}
        {policies.length === 0 && <tr><td colSpan={9} className="empty-row">Không có chính sách lương nào.</td></tr>}
      </tbody></table></div></>}
    </div>
    {detail && <div className="modal-overlay" onClick={() => setDetail(null)}><div className="modal-content" onClick={(e) => e.stopPropagation()}><div className="modal-header"><h3>Chi tiết chính sách #{detail.policy_id}</h3><button className="modal-close" onClick={() => setDetail(null)}>×</button></div><div className="project-summary"><div><strong>{detail.hourly_rate}</strong><span>Lương giờ</span></div><div><strong>{detail.ot_multiplier}</strong><span>OT multiplier</span></div><div><strong>{detail.rounding_rule}</strong><span>Quy tắc làm tròn</span></div></div></div></div>}
    {showForm && <div className="modal-overlay" onClick={closeForm}><div className="modal-content" onClick={(e) => e.stopPropagation()}><div className="modal-header"><h3>{editingId !== null ? 'Sửa chính sách lương' : 'Thêm chính sách lương'}</h3><button className="modal-close" onClick={closeForm}>×</button></div><form onSubmit={handleSubmit} className="project-form">{formError && <p className="form-error">{formError}</p>}<div className="form-row"><div className="form-group"><label>Mã chính sách</label><input type="number" value={form.policy_id} onChange={(e) => setForm({ ...form, policy_id: e.target.value })} disabled={editingId !== null} required /></div><div className="form-group"><label>Tên chính sách</label><input value={form.policy_name} onChange={(e) => setForm({ ...form, policy_name: e.target.value })} required /></div></div><div className="form-row"><div className="form-group"><label>Lương giờ</label><input type="number" value={form.hourly_rate} onChange={(e) => setForm({ ...form, hourly_rate: e.target.value })} required /></div><div className="form-group"><label>Hệ số OT</label><input type="number" step="0.1" value={form.ot_multiplier} onChange={(e) => setForm({ ...form, ot_multiplier: e.target.value })} required /></div></div><div className="form-row"><div className="form-group"><label>Nghỉ có lương</label><input type="number" step="0.1" value={form.leave_paid_multiplier} onChange={(e) => setForm({ ...form, leave_paid_multiplier: e.target.value })} required /></div><div className="form-group"><label>Nghỉ không lương</label><input type="number" step="0.1" value={form.leave_unpaid_multiplier} onChange={(e) => setForm({ ...form, leave_unpaid_multiplier: e.target.value })} required /></div></div><div className="form-row"><div className="form-group"><label>Từ ngày</label><input type="date" value={form.effective_from} onChange={(e) => setForm({ ...form, effective_from: e.target.value })} required /></div><div className="form-group"><label>Đến ngày</label><input type="date" value={form.effective_to} onChange={(e) => setForm({ ...form, effective_to: e.target.value })} required /></div></div><div className="form-row"><div className="form-group"><label>Quy tắc làm tròn</label><input value={form.rounding_rule} onChange={(e) => setForm({ ...form, rounding_rule: e.target.value })} /></div><div className="form-group"><label>Trạng thái</label><select value={form.is_active ? '1' : '0'} onChange={(e) => setForm({ ...form, is_active: e.target.value === '1' })}><option value="1">Active</option><option value="0">Inactive</option></select></div></div><div className="modal-actions"><Button label="Hủy" type="warning" nativeType="button" onClick={closeForm} disabled={loading} /><Button label={loading ? 'Đang lưu...' : 'Lưu'} type="primary" disabled={loading} /></div></form></div></div>}
    </div></MainLayout>
  );
};

export default PayrollPolicyPage;
