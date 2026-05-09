import React from 'react';
import { NavLink } from 'react-router-dom';
import { authService } from '../../services/authService';
import '../../css/sidebar.css';

const menuItems = [
  { to: '/dashboard', icon: '📊', label: 'Dashboard', roles: ['Admin', 'PM', 'Employee'] },
  { to: '/employees', icon: '👥', label: 'Nhân viên', roles: ['Admin'] },
  { to: '/projects', icon: '📁', label: 'Dự án', roles: ['Admin', 'PM', 'Employee'] },
  { to: '/tasks', icon: '✅', label: 'Công việc', roles: ['Admin', 'PM', 'Employee'] },
  { to: '/assignments', icon: '🤝', label: 'Phân công', roles: ['Admin', 'PM'] },
  { to: '/timesheets', icon: '⏱️', label: 'Chấm công', roles: ['Admin', 'PM', 'Employee'] },
  { to: '/leaves', icon: '📅', label: 'Nghỉ phép', roles: ['Admin', 'PM', 'Employee'] },
  { to: '/payroll-policies', icon: '📜', label: 'Chính sách lương', roles: ['Admin'] },
  { to: '/payroll-runs', icon: '💰', label: 'Kỳ lương', roles: ['Admin'] },
  { to: '/payslips', icon: '🧾', label: 'Phiếu lương', roles: ['Admin', 'Employee'] },
];

const Sidebar: React.FC = () => {
  const user = authService.getCurrentUser();
  const role = user?.role;
  const visibleMenuItems = menuItems.filter((item) => role && item.roles.includes(role));

  return (
    <aside className="sidebar-container">
      <div className="sidebar-brand">
        <div className="brand-icon">HR</div>
        <div>
          <h2>HRM System</h2>
          <p>Workforce Suite</p>
        </div>
      </div>

     
      
      <nav className="sidebar-nav">
        <p className="sidebar-section-title">Menu chính</p>
        {visibleMenuItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => isActive ? "menu-item active" : "menu-item"}
          >
            <span className="menu-icon">{item.icon}</span> {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;