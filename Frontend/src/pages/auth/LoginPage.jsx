import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  HeartHandshake,
  Eye,
  EyeOff,
  Lock,
  ArrowLeft,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Modal } from '../../components/Modal';

export function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [role, setRole] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [forgotOpen, setForgotOpen] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!role) {
      setError('Please select your role (Admin or Staff).');
      return;
    }
    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }
    const result = login(email, password, role);
    if (!result.success) {
      setError(result.error);
      return;
    }
    setError('');
    showToast(`Welcome back, ${result.user.name}`, 'success');
    if (result.user.role === 'admin') {
      navigate('/admin', { replace: true });
    } else {
      navigate('/staff', { replace: true });
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card fade-in">
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div className="brand-mark" style={{ width: 54, height: 54, margin: '0 auto 0.9rem' }}>
            <HeartHandshake size={28} />
          </div>
          <h1 style={{ fontSize: '1.55rem', color: 'var(--brown-900)', marginBottom: '0.25rem' }}>
            Staff & Admin Login
          </h1>
          <p style={{ fontSize: '0.93rem', color: 'var(--text-soft)', margin: 0 }}>
            Authorized hospital personnel portal
          </p>
        </div>

        <form onSubmit={handleSubmit} autoComplete="off" noValidate>
          <div className="form-group">
            <label htmlFor="loginRole" className="form-label">
              Role
            </label>
            <select
              id="loginRole"
              name="staff_role_entry"
              className={`form-control ${error && !role ? 'is-invalid' : ''}`}
              value={role}
              onChange={(e) => {
                setRole(e.target.value);
                if (error) setError('');
              }}
            >
              <option value="">Select Role</option>
              <option value="admin">Admin</option>
              <option value="staff">Staff</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="loginEmail" className="form-label">
              Email Address
            </label>
            <input
              id="loginEmail"
              name="staff_email_entry"
              type="email"
              className={`form-control ${error ? 'is-invalid' : ''}`}
              placeholder="Enter your official email"
              autoComplete="off"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError('');
              }}
            />
          </div>

          <div className="form-group">
            <label htmlFor="loginPassword" className="form-label">
              Password
            </label>
            <div className="password-wrap">
              <input
                id="loginPassword"
                name="staff_secret_entry"
                type={showPassword ? 'text' : 'password'}
                className={`form-control ${error ? 'is-invalid' : ''}`}
                style={{ paddingRight: '2.75rem' }}
                placeholder="Enter your password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && (
            <div
              className="form-error"
              style={{
                background: '#fff3f1',
                border: '1px solid #efbfb8',
                padding: '0.65rem 0.85rem',
                borderRadius: 'var(--radius-sm)',
                marginBottom: '1rem',
              }}
            >
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1.15rem' }}>
            <button
              type="button"
              onClick={() => setForgotOpen(true)}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--brown-700)',
                fontWeight: 600,
                fontSize: '0.88rem',
                cursor: 'pointer',
                textDecoration: 'underline',
              }}
            >
              Forgot Password?
            </button>
          </div>

          <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }}>
            <Lock size={18} />
            <span>Login</span>
          </button>
        </form>

        <div
          style={{
            marginTop: '1.5rem',
            paddingTop: '1.15rem',
            borderTop: '1px solid var(--border)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.75rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', color: 'var(--text-soft)' }}>
            <ShieldCheck size={15} color="#2e7d32" />
            <span>For Admin and Staff accounts only. Patients do not need to log in.</span>
          </div>
          <Link to="/" className="btn btn-outline-brown btn-sm">
            <ArrowLeft size={16} />
            <span>Back to Home</span>
          </Link>
        </div>
      </div>

      <Modal
        isOpen={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Password Assistance"
      >
        <p style={{ color: 'var(--text-dark)', fontSize: '0.95rem' }}>
          For security reasons, staff and administrator password resets are handled directly by the
          Hospital IT Desk.
        </p>
        <div
          className="card-brown-tint"
          style={{ borderRadius: 'var(--radius-md)', padding: '0.9rem 1rem', marginBottom: '1rem', fontSize: '0.9rem' }}
        >
          <strong>Hospital IT Support:</strong> Ext. 104 · Ground Floor Admin Wing
        </div>
        <button
          type="button"
          className="btn btn-primary"
          style={{ width: '100%' }}
          onClick={() => setForgotOpen(false)}
        >
          Close
        </button>
      </Modal>
    </div>
  );
}
