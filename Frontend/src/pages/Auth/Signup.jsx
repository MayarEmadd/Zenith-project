import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { signupThunk, clearError } from '../../store/slices/authSlice';
import { AlertCircle, Loader2 } from 'lucide-react';

const Signup = () => {
  const [formData, setFormData] = useState({ 
    userName: '', 
    email: '', 
    password: '', 
    confirmPass: '',
    age: '',
    gender: 'male',
    phone: ''
  });
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector(state => state.auth);

  const handleChange = (e) => {
    if (error) dispatch(clearError());
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPass) {
      alert("Passwords do not match");
      return;
    }
    const resultAction = await dispatch(signupThunk(formData));
    if (signupThunk.fulfilled.match(resultAction)) {
      navigate('/login');
    }
  };

  return (
    <>
      <h1 className="auth-title">Create an account</h1>
      <p className="auth-subtitle">Join Zenith and boost your productivity.</p>

      {error && (
        <div className="error-message">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label" htmlFor="userName">Username</label>
          <input
            type="text"
            id="userName"
            name="userName"
            className="form-input"
            placeholder="johndoe"
            value={formData.userName}
            onChange={handleChange}
            required
            minLength={2}
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="email">Email</label>
          <input
            type="email"
            id="email"
            name="email"
            className="form-input"
            placeholder="you@example.com"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-row" style={{ display: 'flex', gap: '16px' }}>
          <div className="form-group" style={{ flex: 1 }}>
            <label className="form-label" htmlFor="age">Age</label>
            <input
              type="number"
              id="age"
              name="age"
              className="form-input"
              placeholder="25"
              value={formData.age}
              onChange={handleChange}
              required
              min={18}
              max={60}
            />
          </div>
          <div className="form-group" style={{ flex: 1 }}>
            <label className="form-label" htmlFor="gender">Gender</label>
            <select
              id="gender"
              name="gender"
              className="form-input"
              value={formData.gender}
              onChange={handleChange}
              style={{ background: 'rgba(15, 23, 42, 0.4)' }}
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="phone">Phone Number</label>
          <input
            type="text"
            id="phone"
            name="phone"
            className="form-input"
            placeholder="01xxxxxxxxx"
            value={formData.phone}
            onChange={handleChange}
          />
        </div>

        <div className="form-row" style={{ display: 'flex', gap: '16px' }}>
          <div className="form-group" style={{ flex: 1 }}>
            <label className="form-label" htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              className="form-input"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              required
              minLength={8}
            />
          </div>
          <div className="form-group" style={{ flex: 1 }}>
            <label className="form-label" htmlFor="confirmPass">Confirm</label>
            <input
              type="password"
              id="confirmPass"
              name="confirmPass"
              className="form-input"
              placeholder="••••••••"
              value={formData.confirmPass}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? <Loader2 className="animate-spin" size={20} /> : 'Sign Up'}
        </button>
      </form>

      <div className="auth-link-text">
        Already have an account? 
        <Link to="/login" className="auth-link">Sign in</Link>
      </div>
    </>
  );
};

export default Signup;
