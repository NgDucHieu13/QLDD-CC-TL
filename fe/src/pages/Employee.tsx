import React, { useState, useMemo, FormEvent } from 'react';
import MainLayout from '../components/layout/main';
import Button from '../components/ui/Button';
import { useUsers } from '../hook/useUsers';
import { userService } from '../services/userService';
import { accountService } from '../services/accountService';
import { User } from '../types/employee';
import '../css/Employee.css';

const PAGE_SIZE = 8;

type DrawerMode = 'create' | 'edit' | 'view' | null;

const emptyForm = { id_user: '', full_name: '', email: '', phone: '' };
const emptyAccount = { username: '', password: '', role: 'Employee' };

const UserManagementPage: React.FC = () => {
  const { users, loading, error, createUser, updateUser, deleteUser, searchUsers, loadUsers } = useUsers();

  // Pagination
  const [page, setPage] = useState(1);

  // Search
  const [search, setSearch] = useState('');

  // Main drawer
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<DrawerMode>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');

  // Account info for view mode
  const [accountInfo, setAccountInfo] = useState<{ username: string; role: string } | null>(null);
  const [accountLoading, setAccountLoading] = useState(false);

  const [accountForm, setAccountForm] = useState(emptyAccount);
  const [accountError, setAccountError] = useState('');
  const [editHasAccount, setEditHasAccount] = useState(false);

  const totalPages = Math.ceil(users.length / PAGE_SIZE) || 1;
  const paginatedUsers = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return users.slice(start, start + PAGE_SIZE);
  }, [users, page]);

  const openCreate = () => {
    setDrawerMode('create');
    setSelectedUser(null);
    setForm(emptyForm);
    setFormError('');
    setAccountForm(emptyAccount);
    setAccountError('');
    setDrawerOpen(true);
  };

  const openEdit = async (user: User) => {
    setDrawerMode('edit');
    setSelectedUser(user);
    setForm({ id_user: String(user.id_user), full_name: user.full_name, email: user.email, phone: user.phone });
    setFormError('');
    setAccountForm(emptyAccount);
    setAccountError('');
    setEditHasAccount(false);
    try {
      const acc = await userService.getAccountByUserId(user.id_user);
      if (acc) {
        setAccountForm({ username: acc.username, password: '', role: acc.role });
        setEditHasAccount(true);
      }
    } catch {
      // no account
    }
    setDrawerOpen(true);
  };

  const openView = async (user: User) => {
    setDrawerMode('view');
    setSelectedUser(user);
    setForm({ id_user: String(user.id_user), full_name: user.full_name, email: user.email, phone: user.phone });
    setFormError('');
    setAccountForm(emptyAccount);
    setAccountError('');
    setAccountInfo(null);
    setAccountLoading(true);
    try {
      const acc = await userService.getAccountByUserId(user.id_user);
      setAccountInfo(acc);
    } catch {
      setAccountInfo(null);
    } finally {
      setAccountLoading(false);
    }
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    setDrawerMode(null);
    setSelectedUser(null);
    setForm(emptyForm);
    setFormError('');
    setAccountForm(emptyAccount);
    setAccountError('');
    setAccountInfo(null);
    setAccountLoading(false);
    setEditHasAccount(false);
  };

  const validate = () => {
    if (isCreate && !Number(form.id_user)) return 'Vui lòng nhập ID nhân viên';
    if (!form.full_name.trim()) return 'Vui lòng nhập họ và tên';
    if (!form.email.trim()) return 'Vui lòng nhập email';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return 'Email không hợp lệ';
    if (!form.phone.trim()) return 'Vui lòng nhập số điện thoại';
    if (!/^\d{9,12}$/.test(form.phone.replace(/\s/g, ''))) return 'Số điện thoại không hợp lệ';
    return '';
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const msg = validate();
    if (msg) { setFormError(msg); return; }
    setFormError('');

    let ok: boolean;
    if (drawerMode === 'edit' && selectedUser) {
      ok = await updateUser(selectedUser.id_user, {
        full_name: form.full_name,
        email: form.email,
        phone: form.phone,
      });

      if (ok && accountForm.username.trim()) {
        try {
          if (editHasAccount) {
            await accountService.update(selectedUser.id_user, {
              username: accountForm.username.trim(),
              password: accountForm.password || undefined,
              role: accountForm.role,
            });
          } else {
            if (!accountForm.password || accountForm.password.length < 4) {
              setAccountError('Mật khẩu ít nhất 4 ký tự');
              return;
            }
            await accountService.create({
              id_user: selectedUser.id_user,
              username: accountForm.username.trim(),
              password: accountForm.password,
              role: accountForm.role,
            });
          }
        } catch (err: any) {
          setAccountError(err?.message || 'Không thể cập nhật tài khoản');
          return;
        }
      }
    } else {
      const created = await createUser({ ...form, id_user: Number(form.id_user) });
      ok = Boolean(created);

      const hasAccountInput = accountForm.username.trim() || accountForm.password.trim();
      if (created && hasAccountInput) {
        if (!accountForm.username.trim()) {
          setAccountError('Vui lòng nhập tên đăng nhập');
          return;
        }
        if (!accountForm.password || accountForm.password.length < 4) {
          setAccountError('Mật khẩu ít nhất 4 ký tự');
          return;
        }

        try {
          await userService.createAccount({
            id_user: created.id_user,
            username: accountForm.username.trim(),
            password: accountForm.password,
            role: accountForm.role,
          });
        } catch (err: any) {
          setAccountError(err?.message || 'Không thể tạo tài khoản');
          return;
        }
      }
    }
    if (ok) closeDrawer();
  };

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    setPage(1);
    if (!search.trim()) {
      loadUsers();
    } else {
      searchUsers(search.trim());
    }
  };

  const handleDelete = async (id: number) => {
    const ok = await deleteUser(id);
    if (ok && paginatedUsers.length === 1 && page > 1) setPage(page - 1);
  };

  const isView = drawerMode === 'view';
  const isEdit = drawerMode === 'edit';
  const isCreate = drawerMode === 'create';

  return (
    <MainLayout>
      <div className="page-content">
        <div className="table-card">
          <div className="page-header">
            <h2>Quản lý nhân viên</h2>
            <div className="header-actions">
              <form onSubmit={handleSearch} className="search-form">
                <input
                  type="text"
                  placeholder="Tìm theo tên, email, số điện thoại..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <Button label="Tìm" type="primary" disabled={loading} />
              </form>
              <button className="btn-add" onClick={openCreate} disabled={loading}>+ Thêm nhân viên</button>
            </div>
          </div>

          {error && <p className="page-error">{error}</p>}

          {loading ? (
            <p className="loading-text">Đang tải dữ liệu...</p>
          ) : (
            <>
              <table className="emp-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Họ và tên</th>
                    <th>Email</th>
                    <th>Số điện thoại</th>
                    <th style={{ textAlign: 'center' }}>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedUsers.map((user) => (
                    <tr key={user.id_user}>
                      <td>{user.id_user}</td>
                      <td><strong>{user.full_name}</strong></td>
                      <td>{user.email}</td>
                      <td>{user.phone}</td>
                      <td style={{ textAlign: 'center' }}>
                        <button className="action-btn view" onClick={() => openView(user)}>Xem</button>
                        <button className="action-btn edit" onClick={() => openEdit(user)}>Sửa</button>
                        <button className="action-btn delete" onClick={() => handleDelete(user.id_user)}>Xóa</button>
                      </td>
                    </tr>
                  ))}
                  {paginatedUsers.length === 0 && (
                    <tr>
                      <td colSpan={5} className="empty-row">Không có nhân viên nào.</td>
                    </tr>
                  )}
                </tbody>
              </table>

              {users.length > PAGE_SIZE && (
                <div className="pagination">
                  <button disabled={page === 1} onClick={() => setPage(page - 1)}>‹ Trước</button>
                  <span>Trang {page} / {totalPages}</span>
                  <button disabled={page === totalPages} onClick={() => setPage(page + 1)}>Sau ›</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Main Drawer */}
      {drawerOpen && (
        <div className="drawer-overlay" onClick={closeDrawer}>
          <div className={`drawer-panel ${isCreate || isEdit ? 'drawer-panel-wide' : ''}`} onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <h3>
                {isCreate && 'Thêm nhân viên'}
                {isEdit && 'Chỉnh sửa nhân viên'}
                {isView && 'Chi tiết nhân viên'}
              </h3>
              <button className="drawer-close" onClick={closeDrawer}>×</button>
            </div>

            <form onSubmit={handleSubmit} className="drawer-form">
              {formError && <p className="form-error">{formError}</p>}
              {accountError && <p className="form-error">{accountError}</p>}

              <div className={isCreate || isEdit ? 'employee-account-grid' : ''}>
                <div className="employee-form-card">
                  <h4>Thông tin nhân viên</h4>
                  <div className="form-group">
                    <label>ID nhân viên</label>
                    <input
                      type="number"
                      value={form.id_user}
                      onChange={(e) => setForm({ ...form, id_user: e.target.value })}
                      disabled={!isCreate}
                      placeholder="Nhập ID nhân viên"
                    />
                  </div>

                  <div className="form-group">
                    <label>Họ và tên</label>
                    <input
                      type="text"
                      value={form.full_name}
                      onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                      disabled={isView}
                      placeholder="Nhập họ và tên"
                    />
                  </div>

                  <div className="form-group">
                    <label>Email</label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      disabled={isView}
                      placeholder="example@email.com"
                    />
                  </div>

                  <div className="form-group">
                    <label>Số điện thoại</label>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      disabled={isView}
                      placeholder="0901234567"
                    />
                  </div>
                </div>

                {(isCreate || isEdit) && (
                  <div className="account-mini-card">
                    <h4>{isEdit ? (editHasAccount ? 'Cập nhật tài khoản' : 'Tạo tài khoản') : 'Tài khoản đăng nhập'}</h4>
                    <p>{isEdit ? (editHasAccount ? 'Chỉnh sửa thông tin đăng nhập.' : 'Thêm tài khoản cho nhân viên này.') : 'Tùy chọn tạo tài khoản ngay khi thêm nhân viên.'}</p>
                    <div className="form-group">
                      <label>ID Tài khoản</label>
                      <input
                        type="text"
                        value={isEdit ? (selectedUser?.id_user ?? '') : (form.id_user ?? '')}
                        disabled
                      />
                    </div>
                    <div className="form-group">
                      <label>Tên đăng nhập</label>
                      <input
                        type="text"
                        value={accountForm.username}
                        onChange={(e) => setAccountForm({ ...accountForm, username: e.target.value })}
                        placeholder="username"
                      />
                    </div>
                    <div className="form-group">
                      <label>Mật khẩu</label>
                      <input
                        type="password"
                        value={accountForm.password}
                        onChange={(e) => setAccountForm({ ...accountForm, password: e.target.value })}
                        placeholder={isEdit ? 'Để trống nếu không đổi' : '••••••'}
                      />
                    </div>
                    <div className="form-group">
                      <label>Vai trò</label>
                      <select
                        value={accountForm.role}
                        onChange={(e) => setAccountForm({ ...accountForm, role: e.target.value })}
                      >
                        <option value="Employee">Nhân viên</option>
                        <option value="PM">Quản lý dự án</option>
                        <option value="Admin">Quản trị viên</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>

              {isView && (
                <div className="account-info-section">
                  <h4>Thông tin tài khoản</h4>
                  {accountLoading ? (
                    <p className="account-loading">Đang tải...</p>
                  ) : accountInfo ? (
                    <div className="account-details">
                      <div className="account-row">
                        <span className="account-label">Tên đăng nhập:</span>
                        <span className="account-value">{accountInfo.username}</span>
                      </div>
                      <div className="account-row">
                        <span className="account-label">Vai trò:</span>
                        <span className="account-badge">{accountInfo.role}</span>
                      </div>
                    </div>
                  ) : (
                    <p className="account-empty">Chưa có tài khoản đăng nhập.</p>
                  )}
                </div>
              )}

              {!isView && (
                <div className="drawer-actions">
                  <Button label="Hủy" type="warning" onClick={closeDrawer} disabled={loading} />
                  <Button label={loading ? 'Đang lưu...' : 'Lưu'} type="primary" disabled={loading} />
                </div>
              )}

              {isView && (
                <div className="drawer-actions">
                  <Button label="Đóng" type="primary" onClick={closeDrawer} />
                </div>
              )}
            </form>

          </div>
        </div>
      )}
    </MainLayout>
  );
};

export default UserManagementPage;