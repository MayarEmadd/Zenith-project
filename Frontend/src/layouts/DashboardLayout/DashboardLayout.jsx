import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { LayoutDashboard, CheckSquare, Settings, LogOut, Bell } from 'lucide-react';
import Logo from '../../components/Logo/Logo';
import { logout } from '../../store/slices/authSlice';
import { fetchNotifications } from '../../store/slices/notificationSlice';
import './DashboardLayout.css';

const navItems = [
  { id: 'boards', label: 'Boards', icon: LayoutDashboard, path: '/boards' },
  { id: 'my-tasks', label: 'My Tasks', icon: CheckSquare, path: '/tasks' },
  { id: 'settings', label: 'Settings', icon: Settings, path: '/settings' },
];

const DashboardLayout = () => {
  const dispatch = useDispatch();
  const user = useSelector(state => state.auth.user);
  const { unreadCount } = useSelector(state => state.notification);

  React.useEffect(() => {
    dispatch(fetchNotifications());
  }, [dispatch]);

  const handleLogout = () => {
    dispatch(logout());
  };

  const userInitial = user?.userName?.charAt(0).toUpperCase() || 'U';

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className="sidebar glass-panel">
        <div className="sidebar-header">
          <Logo />
        </div>
        
        <nav className="sidebar-nav">
          <h3 className="nav-section-title">Workspace</h3>
          <ul>
            {navItems.map((item) => (
              <li key={item.id}>
                <NavLink 
                  to={item.path} 
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <item.icon className="nav-icon" size={20} />
                  <span>{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <button className="nav-link logout-btn" onClick={handleLogout}>
            <LogOut className="nav-icon" size={20} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="main-content">
        {/* Top Navigation */}
        <header className="top-nav glass-panel">
          <div className="top-nav-left">
            <h2 className="current-page-title">Workspace</h2>
          </div>
          <div className="top-nav-right">
            <button className="icon-btn">
              <Bell size={20} />
              {unreadCount > 0 && <span className="notification-badge">{unreadCount}</span>}
            </button>
            <div className="user-avatar" title={user?.userName}>
              <span>{userInitial}</span>
            </div>
          </div>
        </header>

        {/* Dynamic Page Content */}
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
