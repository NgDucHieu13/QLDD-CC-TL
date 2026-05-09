import React, { FormEvent, useEffect, useState } from 'react';
import MainLayout from '../components/layout/main';
import Button from '../components/ui/Button';
import { useAccounts } from '../hook/useAccounts';
import { authService } from '../services/authService';
import { userService } from '../services/userService';
import { Account } from '../types/account';
import { User } from '../types/employee';
import '../css/Employee.css';

const emptyForm = { id_user: '', username: '', password: '', role: 'Employee' };

const AccountPage: React.FC = () => {
  const { accounts, loading, error, createAccount, updateAccount, deleteAccount } = useAccounts();
  const currentUser = authService.getCurrentUser();
  const isAdmin = currentUser?.role === 'Admin';
  const isEmployee = currentUser?.role === 'Employee';

  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    userService.getAll().then(setUsers).catch(() => {});
  }, []);

  const [showForm, setShowForm] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');

  const openCreate = () => {
    setEditingAccount(null);
    setForm(emptyForm);
    setFormError('');
    setShowForm(true);
  };

  const openEdit = (account: Account) => {
    setEditingAccount(account);
    setForm({
      id_user: String(account.id_user),
      username: account.username,
      password: '',
      role: account.role,
    });
    setFormError('');
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingAccount(null);
    setForm(emptyForm);
    setFormError('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!form.username.trim()) {
      setFormError('Vui lòng nhập username');
      return;
    }

    if (!editingAccount) {
      if (!Number(form.id_user)) {
        setFormError('Vui lòng chọn nhân viên');
        return;
      }
      if (!form.password.trim()) {
        setFormError('Vui lòng nhập mật khẩu');
        return;
      }
    }

    const ok = editingAccount
      ? await updateAccount(editingAccount.id_user, {
          username: form.username.trim(),
          password: form.password.trim() || undefined,
          role: isAdmin ? form.role : undefined,
        })
      : await createAccount({
          id_user: Number(form.id_user),
          username: form.username.trim(),
          password: form.password,
          role: form.role,
        });

    if (ok) closeForm();
  };

  return (
    <MainLayout>
      <div className="page-content">
        <div className="table-card">
          <div className="page-header">
            <h2>Quản lý tài khoản</h2>
            {isAdmin && <button className="btn-add" onClick={openCreate} disabled={loading}>+ Thêm tài khoản</button>}
          </div>

          {error && <p className="page-error">{error}</p>}
          {currentUser?.role === 'PM' && <p className="page-error">PM không có quyền thao tác tài khoản.</p>}

          {loading ? (
            <p className="loading-text">Đang tải dữ liệu...</p>
          ) : (
            <table className="emp-table">
              <thead>
                <tr>
                  <th>ID nhân viên</th>
                  <th>Username</th>
                  <th>Vai trò</th>
                  <th>Nhân viên</th>
                  <th>Email</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {accounts.map((account) => (
                  <tr key={account.id_user}>
                    <td>{account.id_user}</td>
                    <td><strong>{account.username}</strong></td>
                    <td><span className="account-badge">{account.role}</span></td>
                    <td>{account.full_name || '-'}</td>
                    <td>{account.email || '-'}</td>
                    <td>
                      {(isAdmin || isEmployee) && (
                        <Button label="Sửa" type="success" onClick={() => openEdit(account)} disabled={loading} />
                      )}
                      {isAdmin && (
                        <>
                          <span style={{ marginLeft: 8 }} />
                          <Button label="Xóa" type="danger" onClick={() => deleteAccount(account.id_user)} disabled={loading} />
                        </>
                      )}
                    </td>
                  </tr>
                ))}
                {accounts.length === 0 && (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', color: '#64748b', padding: 40 }}>
                      Không có tài khoản nào.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        {showForm && (
          <div className="modal-overlay">
            <div className="modal-content">
              <div className="modal-header">
                <h3>{editingAccount ? 'Cập nhật tài khoản' : 'Thêm tài khoản'}</h3>
                <button className="modal-close" onClick={closeForm}>×</button>
              </div>

              <form onSubmit={handleSubmit} className="modal-form">
                {formError && <p className="form-error">{formError}</p>}

                <div className="form-group">
                  <label>Nhân viên</label>
                  {editingAccount ? (
                    <input type="text" value={form.id_user} disabled />
                  ) : (
                    <select
                      value={form.id_user}
                      onChange={(e) => setForm({ ...form, id_user: e.target.value })}
                    >
                      <option value="">-- Chọn nhân viên --</option>
                      {users
                        .filter((u) => !accounts.some((a) => a.id_user === u.id_user))
                        .map((u) => (
                          <option key={u.id_user} value={u.id_user}>
                            {u.id_user} - {u.full_name}
                          </option>
                        ))}
                    </select>
                  )}
                </div>

                <div className="form-group">
                  <label>ID Tài khoản</label>
                  <input
                    type="text"
                    value={form.id_user || ''}
                    disabled
                    placeholder="Chọn nhân viên để hiển thị"
                  />
                </div>

                <div className="form-group">
                  <label>Username</label>
                  <input
                    type="text"
                    value={form.username}
                    onChange={(e) => setForm({ ...form, username: e.target.value })}
                    placeholder="Nhập username"
                  />
                </div>

                <div className="form-group">
                  <label>Mật khẩu</label>
                  <input
                    type="password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder={editingAccount ? 'Để trống nếu không đổi' : 'Nhập mật khẩu'}
                  />
                </div>

                {isAdmin && (
                  <div className="form-group">
                    <label>Vai trò</label>
                    <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                      <option value="Admin">Admin</option>
                      <option value="PM">PM</option>
                      <option value="Employee">Employee</option>
                    </select>
                  </div>
                )}

                <div className="form-actions">
                  <Button label="Hủy" type="warning" onClick={closeForm} disabled={loading} />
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

export default AccountPage;
