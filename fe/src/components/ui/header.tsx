import React from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/authService';
import '../../css/header.css';

const Header: React.FC = () => {
  const navigate = useNavigate();
  const user = authService.getCurrentUser();
  const displayName = user?.fullName || user?.username || 'Người dùng';
  const initials = displayName
    .split(' ')
    .map((word) => word.charAt(0))
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = () => {
    authService.logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="header-container">
      <div>
        <p className="header-eyebrow">Human Resource Management</p>
        <h3>Xin chào, {displayName}</h3>
      </div>

      <div className="header-actions">
        <div className="user-profile">
          <div className="user-avatar">{initials || 'U'}</div>
          <div className="user-meta">
            <b>{displayName}</b>
            <span>{user?.role || 'User'}</span>
          </div>
        </div>
        <button className="btn-logout" onClick={handleLogout}>Đăng xuất</button>
      </div>
    </header>
  );
};
export default Header;