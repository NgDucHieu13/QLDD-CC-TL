import React from 'react';
import MainLayout from '../components/layout/main';
import Button from '../components/ui/Button';
import '../css/Employee.css';

const UserForm: React.FC = () => {
  return (
    <MainLayout>
      <div className="page-content">
        <div className="table-card" style={{ maxWidth: '600px', margin: '0 auto' }}>
          <h2>Thêm / Cập nhật người dùng</h2>
          
          <form className="custom-form" style={{ marginTop: '20px' }}>
            <div className="form-group">
              <label>Họ và tên</label>
              <input type="text" placeholder="Nhập họ và tên" required />
            </div>

            <div className="form-group">
              <label>Tuổi</label>
              <input type="number" placeholder="Nhập số tuổi" min="18" required />
            </div>

            <div className="form-group">
              <label>Mật khẩu</label>
              <input type="password" placeholder="Nhập mật khẩu" required />
            </div>

            <div className="form-group">
              <label>Vai trò (Role)</label>
              <select required>
                <option value="">-- Chọn vai trò --</option>
                <option value="admin">Admin (Quản trị viên)</option>
                <option value="pm">Project Manager (Quản lý dự án)</option>
                <option value="employee">Employee (Nhân viên)</option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '30px' }}>
              <Button label="Lưu người dùng" type="primary" />
              <Button label="Hủy bỏ" type="danger" />
            </div>
          </form>
        </div>
      </div>
    </MainLayout>
  );
};

export default UserForm;