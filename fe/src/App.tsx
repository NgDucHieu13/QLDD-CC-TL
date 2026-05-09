import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AuthPage from './pages/Auth';
import DashboardPage from './pages/Dashboard';
import UserManagementPage from './pages/Employee';
import ProjectPage from './pages/Project';
import TaskPage from './pages/Task';
import AssignmentPage from './pages/Assignment';
import UserForm from './pages/Users';
import TimesheetPage from './pages/Timesheet';
import LeavePage from './pages/Leave';
import PayrollPolicyPage from './pages/PayrollPolicy';
import PayrollRunPage from './pages/PayrollRun';
import PayslipPage from './pages/Payslip';
import ProtectedRoute from './components/layout/ProtectedRoute';
import { authService } from './services/authService';
import './App.css';

function App() {
  const getHomePath = () => {
    return '/dashboard';
  };

  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<Navigate to={authService.isAuthenticated() ? getHomePath() : '/login'} />} />
          
          <Route path="/login" element={<AuthPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={['Admin', 'PM', 'Employee']}>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/employees"
            element={
              <ProtectedRoute allowedRoles={['Admin', 'Employee']}>
                <UserManagementPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/projects"
            element={
              <ProtectedRoute allowedRoles={['Admin', 'PM', 'Employee']}>
                <ProjectPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/users"
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <UserForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tasks"
            element={
              <ProtectedRoute allowedRoles={['Admin', 'PM', 'Employee']}>
                <TaskPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/assignments"
            element={
              <ProtectedRoute allowedRoles={['Admin', 'PM']}>
                <AssignmentPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/timesheets"
            element={
              <ProtectedRoute allowedRoles={['Admin', 'PM', 'Employee']}>
                <TimesheetPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/leaves"
            element={
              <ProtectedRoute allowedRoles={['Admin', 'PM', 'Employee']}>
                <LeavePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/payroll-policies"
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <PayrollPolicyPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/payroll-runs"
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <PayrollRunPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/payslips"
            element={
              <ProtectedRoute allowedRoles={['Admin', 'Employee']}>
                <PayslipPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
          
        </Routes>
      </div>
    </Router>
  );
}

export default App;