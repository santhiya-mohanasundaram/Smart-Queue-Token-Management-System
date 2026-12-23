import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import {
  HeartHandshake,
  LayoutDashboard,
  Building2,
  Stethoscope,
  MonitorSpeaker,
  Users,
  UserCheck,
  Ticket,
  ListOrdered,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ADMIN_NAV = [
  { to: '/admin', label: 'Dashboard Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/departments', label: 'Manage Departments', icon: Building2 },
  { to: '/admin/doctors', label: 'Manage Doctors', icon: Stethoscope },
  { to: '/admin/counters', label: 'Manage Counters', icon: MonitorSpeaker },
  { to: '/admin/staff', label: 'Manage Staff', icon: Users },
  { to: '/admin/customers', label: 'View All Customers', icon: UserCheck },
  { to: '/admin/tokens', label: 'View All Tokens', icon: Ticket },
  { to: '/admin/queue', label: 'Queue Management', icon: ListOrdered },
  { to: '/admin/reports', label: 'Waiting Time Reports', icon: BarChart3 },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

const STAFF_NAV = [
  { to: '/staff', label: 'Staff Dashboard', icon: LayoutDashboard, end: true },
];

export function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = user?.role === 'admin' ? ADMIN_NAV : STAFF_NAV;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="dash-shell">
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.35)',
            zIndex: 55,
          }}
        />
      )}

      <aside className={`dash-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="dash-sidebar-header">
          <div className="brand-mark" style={{ width: 38, height: 38 }}>
            <HeartHandshake size={20} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 800, fontSize: '0.96rem', color: '#fff' }}>
              Verdant Care
            </div>
            <div style={{ fontSize: '0.74rem', color: '#c8e6c9', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {user?.role === 'admin' ? 'Admin Portal' : 'Staff Portal'}
            </div>
          </div>
          <button
            type="button"
            className="dash-menu-btn"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            style={{ background: 'transparent', border: 'none', color: '#fff' }}
          >
            <X size={20} />
          </button>
        </div>

        <nav className="dash-nav" aria-label="Dashboard navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `dash-nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="dash-sidebar-footer">
          <Link
            to="/queue-display"
            target="_blank"
            className="dash-nav-link"
            style={{ marginBottom: '0.35rem', fontSize: '0.88rem' }}
          >
            <ExternalLink size={16} />
            <span>Public Queue Display</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="dash-nav-link"
            style={{
              width: '100%',
              background: 'rgba(255,255,255,0.08)',
              border: 'none',
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="dash-main">
        <header className="dash-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              type="button"
              className="dash-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <Menu size={20} />
            </button>
            <div>
              <div style={{ fontWeight: 700, color: 'var(--brown-900)', fontSize: '1rem' }}>
                Smart Queue & Token Management
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-soft)' }}>
                {user?.role === 'admin'
                  ? 'Hospital Administration Console (English)'
                  : 'Counter Operations Panel (English)'}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--brown-900)' }}>
                {user?.name}
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--green-700)', fontWeight: 600 }}>
                {user?.title || user?.role}
              </div>
            </div>
            <button type="button" onClick={handleLogout} className="btn btn-outline-brown btn-sm">
              <LogOut size={15} />
              <span>Logout</span>
            </button>
          </div>
        </header>

        <main className="dash-content fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
