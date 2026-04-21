import React from 'react';
import { Outlet } from 'react-router-dom';
import Logo from '../../components/Logo/Logo';
import './AuthLayout.css';

const AuthLayout = () => {
  return (
    <div className="auth-layout">
      {/* Decorative background elements */}
      <div className="auth-blob auth-blob-1"></div>
      <div className="auth-blob auth-blob-2"></div>

      <header className="auth-header">
        <Logo />
      </header>

      <main className="auth-container">
        <div className="auth-card glass-panel">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AuthLayout;
