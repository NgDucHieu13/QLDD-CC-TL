import React, { useEffect, useState } from 'react';
import MainLayout from '../components/layout/main';
import { authService } from '../services/authService';
import { userService } from '../services/userService';
import { useLeaves } from '../hook/useLeaves';
import { usePayslips } from '../hook/usePayslips';
import { useProjects } from '../hook/useProjects';
import { useTasks } from '../hook/useTasks';
import { useTimesheets } from '../hook/useTimesheets';
import '../css/Dashboard.css';
import '../css/Employee.css';

const DashboardPage: React.FC = () => {
  const user = authService.getCurrentUser();
  const role = user?.role || '';
  const isEmployee = role === 'Employee';
  const [employeeCount, setEmployeeCount] = useState(0);
  const { projects } = useProjects();
  const { tasks } = useTasks();
  const { timesheets } = useTimesheets();
  const { leaves } = useLeaves(isEmployee);
  const { payslips } = usePayslips(isEmployee);

  useEffect(() => {
    const loadEmployeeCount = async () => {
      try {
        const data = await userService.getAll();
        setEmployeeCount(data.length);
      } catch {
        setEmployeeCount(0);
      }
    };

    if (role === 'Admin') {
      loadEmployeeCount();
    }
  }, [role]);

  const pendingLeaves = leaves.filter((item) => item.status === 'Pending').length;
  const pendingTimesheets = timesheets.filter((item) => item.status === 'Pending').length;
  const activeTasks = tasks.filter((item) => item.status === 'In Progress');
  const recentWorkHours = timesheets.reduce((sum, item) => sum + Number(item.work_hours || 0), 0);
  const latestLeave = leaves[0];
  const latestPayslip = payslips[0];
  const activeProjects = projects.filter((item) => item.status === 'In Progress');

  const cards = role === 'Admin' ? [
    { label: 'Tổng số nhân viên', value: employeeCount },
    { label: 'Tổng số dự án', value: projects.length },
    { label: 'Tổng số task', value: tasks.length },
    { label: 'Nghỉ phép chờ duyệt', value: pendingLeaves },
    { label: 'Timesheet chờ duyệt', value: pendingTimesheets },
    { label: 'Kỳ lương hiện tại', value: '-' },
  ] : role === 'PM' ? [
    { label: 'Dự án đang quản lý', value: activeProjects.length || projects.length },
    { label: 'Task trong dự án', value: tasks.length },
    { label: 'Nhân viên đang tham gia', value: '-' },
    { label: 'Timesheet chờ duyệt', value: pendingTimesheets },
    { label: 'Nghỉ phép chờ duyệt', value: pendingLeaves },
  ] : [
    { label: 'Task đang làm', value: activeTasks.length },
    { label: 'Tổng giờ làm gần đây', value: recentWorkHours },
    { label: 'Đơn nghỉ phép gần đây', value: latestLeave ? `${latestLeave.leave_type} - ${latestLeave.status}` : '-' },
    { label: 'Phiếu lương gần nhất', value: latestPayslip ? latestPayslip.net_salary : '-' },
  ];

  return (
    <MainLayout>
      <div className="page-content">
        <div className="table-card project-card">
          <div className="page-header project-header">
            <div>
              <span className="project-eyebrow">Dashboard</span>
              <h2>Tổng quan {role || 'người dùng'}</h2>
              <p className="project-subtitle">
                Chào mừng {user?.fullName || user?.username || 'bạn'} đến với Hệ thống Quản lý Nhân sự.
              </p>
            </div>
          </div>

          <div className="project-summary">
            {cards.map((card) => (
              <div key={card.label}>
                <strong>{card.value}</strong>
                <span>{card.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default DashboardPage;
