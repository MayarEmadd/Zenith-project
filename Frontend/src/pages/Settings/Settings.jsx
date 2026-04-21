import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { updateProfileThunk, clearError } from '../../store/slices/authSlice';
import { User, Mail, Calendar, Phone, Shield, Loader2, CheckCircle } from 'lucide-react';
import './Settings.css';

const Settings = () => {
  const dispatch = useDispatch();
  const { user, loading, error } = useSelector(state => state.auth);
  const [activeTab, setActiveTab] = useState('profile');
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    userName: user?.userName || '',
    email: user?.email || '',
    age: user?.age || '',
    phone: user?.phone || '',
    gender: user?.gender || 'male'
  });

  const [passwordData, setPasswordData] = useState({
    oldPassword: '',
    newPassword: '',
    cPassword: ''
  });

  const handleChange = (e) => {
    if (error) dispatch(clearError());
    setSuccess(false);
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e) => {
    if (error) dispatch(clearError());
    setSuccess(false);
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await dispatch(updateProfileThunk(formData));
    if (updateProfileThunk.fulfilled.match(result)) {
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.cPassword) {
      // Small local validation
      return;
    }
    const result = await dispatch(changePasswordThunk(passwordData));
    if (changePasswordThunk.fulfilled.match(result)) {
      setSuccess(true);
      setPasswordData({ oldPassword: '', newPassword: '', cPassword: '' });
      setTimeout(() => setSuccess(false), 3000);
    }
  };

  return (
    <div className="settings-page">
      <div className="page-header">
        <h1 className="text-gradient">Settings</h1>
        <p>Update your personal information and account preferences.</p>
      </div>

      <div className="settings-container">
        <div className="settings-sidebar glass-panel">
          <div className="profile-preview">
            <div className="profile-large-avatar">
              {user?.userName?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="profile-info">
              <h3>{user?.userName}</h3>
              <p>{user?.email}</p>
            </div>
          </div>
          
          <nav className="settings-nav">
            <button 
              className={`settings-nav-item ${activeTab === 'profile' ? 'active' : ''}`}
              onClick={() => { setActiveTab('profile'); setSuccess(false); dispatch(clearError()); }}
            >
              <User size={18} /> Profile
            </button>
            <button 
              className={`settings-nav-item ${activeTab === 'password' ? 'active' : ''}`}
              onClick={() => { setActiveTab('password'); setSuccess(false); dispatch(clearError()); }}
            >
              <Shield size={18} /> Password
            </button>
          </nav>
        </div>

        <div className="settings-content glass-panel">
          {activeTab === 'profile' ? (
            <form onSubmit={handleSubmit}>
              <div className="settings-section">
                <h2 className="section-title">Personal Information</h2>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label"><User size={14} /> Full Name</label>
                    <input type="text" name="userName" className="form-input" value={formData.userName} onChange={handleChange} />
                  </div>
                  <div className="form-group">
                    <label className="form-label"><Mail size={14} /> Email Address</label>
                    <input type="email" name="email" className="form-input" value={formData.email} onChange={handleChange} />
                  </div>
                  <div className="form-group">
                    <label className="form-label"><Calendar size={14} /> Age</label>
                    <input type="number" name="age" className="form-input" value={formData.age} onChange={handleChange} min={18} max={60} />
                  </div>
                  <div className="form-group">
                    <label className="form-label"><Phone size={14} /> Phone Number</label>
                    <input type="text" name="phone" className="form-input" value={formData.phone} onChange={handleChange} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Gender</label>
                    <select name="gender" className="form-input" value={formData.gender} onChange={handleChange}>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                    </select>
                  </div>
                </div>
              </div>
              
              {error && <div className="error-message mt-4">{error}</div>}
              
              <div className="settings-actions">
                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? <Loader2 className="animate-spin" size={18} /> : 'Save Changes'}
                </button>
                {success && <div className="success-badge"><CheckCircle size={16} /> Changes saved successfully!</div>}
              </div>
            </form>
          ) : (
            <form onSubmit={handlePasswordSubmit}>
              <div className="settings-section">
                <h2 className="section-title">Security</h2>
                <div className="form-grid single-col">
                  <div className="form-group">
                    <label className="form-label">Current Password</label>
                    <input 
                      type="password" 
                      name="oldPassword" 
                      className="form-input" 
                      value={passwordData.oldPassword} 
                      onChange={handlePasswordChange} 
                      autoComplete="new-password"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">New Password</label>
                    <input 
                      type="password" 
                      name="newPassword" 
                      className="form-input" 
                      value={passwordData.newPassword} 
                      onChange={handlePasswordChange} 
                      autoComplete="new-password"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Confirm New Password</label>
                    <input 
                      type="password" 
                      name="cPassword" 
                      className="form-input" 
                      value={passwordData.cPassword} 
                      onChange={handlePasswordChange} 
                      autoComplete="new-password"
                      required
                    />
                  </div>
                </div>
              </div>

              {passwordData.newPassword !== passwordData.cPassword && passwordData.cPassword !== '' && (
                <div className="error-message mt-2">Passwords do not match</div>
              )}
              {error && <div className="error-message mt-4">{error}</div>}

              <div className="settings-actions">
                <button type="submit" className="btn-primary" disabled={loading || passwordData.newPassword !== passwordData.cPassword}>
                  {loading ? <Loader2 className="animate-spin" size={18} /> : 'Update Password'}
                </button>
                {success && <div className="success-badge"><CheckCircle size={16} /> Password updated successfully!</div>}
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;
