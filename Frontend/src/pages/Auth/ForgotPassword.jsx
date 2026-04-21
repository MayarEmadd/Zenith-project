import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AlertCircle, Loader2, CheckCircle2 } from 'lucide-react';
import { authApi } from '../../api/authApi';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');
    try {
      await authApi.forgetCode(email);
      setMessage('A reset code has been sent to your email.');
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to send reset code');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <h1 className="auth-title">Reset Password</h1>
      <p className="auth-subtitle">Enter your email and we'll send you a recovery code.</p>

      {error && (
        <div className="error-message">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {message && (
        <div className="error-message" style={{ background: 'var(--accent-emerald-light)', color: 'var(--accent-emerald)' }}>
          <CheckCircle2 size={18} />
          <span>{message}</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label" htmlFor="email">Email</label>
          <input
            type="email"
            id="email"
            name="email"
            className="form-input"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? <Loader2 className="animate-spin" size={20} /> : 'Send Code'}
        </button>
      </form>

      <div className="auth-link-text">
        Remembered your password? 
        <Link to="/login" className="auth-link">Sign in</Link>
      </div>
    </>
  );
};

export default ForgotPassword;
