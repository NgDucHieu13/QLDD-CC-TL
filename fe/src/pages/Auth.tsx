import React, { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApiError } from '../api/apiError';
import { authService } from '../services/authService';
import '../css/Auth.css';

const AuthPage: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const getRedirectPath = () => {
    return '/dashboard';
  };

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedUsername = username.trim();

    if (!trimmedUsername || !password) {
      setErrorMessage('Vui lòng nhập đầy đủ tài khoản và mật khẩu.');
      return;
    }

    setErrorMessage('');
    setIsSubmitting(true);

    try {
      const response = await authService.login({
        username: trimmedUsername,
        password,
      });

      navigate(getRedirectPath(), { replace: true });
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Không thể kết nối server. Vui lòng thử lại.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-body">
      <section className="auth-card">
        <div className="auth-brand">
          <h1>HRM SYSTEM</h1>
          <p>Đăng nhập để tiếp tục quản lý nhân sự</p>
        </div>

        <form className="auth-login-form" onSubmit={handleLogin}>
          <label htmlFor="username">Tài khoản</label>
          <input
            id="username"
            type="text"
            placeholder="Nhập username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            disabled={isSubmitting}
            autoComplete="username"
          />

          <label htmlFor="password">Mật khẩu</label>
          <input
            id="password"
            type="password"
            placeholder="Nhập mật khẩu"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={isSubmitting}
            autoComplete="current-password"
          />

          {errorMessage && <p className="auth-error">{errorMessage}</p>}

          <button className="auth-submit-button" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </button>
        </form>
      </section>
    </div>
  );
};

export default AuthPage;
