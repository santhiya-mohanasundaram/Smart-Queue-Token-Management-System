import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Stethoscope, Eye, EyeOff, Lock, ArrowLeft, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

/**
 * Dedicated Hospital Counter Staff Login view.
 */
export function StaffLoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Please enter your staff email and password.');
      return;
    }
    const result = login(email, password, 'staff');
    if (!result.success) {
      setError(result.error);
      return;
    }
    setError('');
    showToast(`Welcome back, ${result.user.name}`, 'success');
    navigate('/staff', { replace: true });
  };

  return (
    <div className="auth-page">
      <div className="auth-card fade-in">
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div className="brand-mark" style={{ width: 54, height: 54, margin: '0 auto 0.9rem' }}>
            <Stethoscope size={28} />
          </div>
          <h1 style={{ fontSize: '1.55rem', color: 'var(--brown-900)', marginBottom: '0.25rem' }}>
            Staff Counter Login
          </h1>
          <p style={{ fontSize: '0.93rem', color: 'var(--text-soft)', margin: 0 }}>
            Sign in to manage your assigned hospital counter queue
          </p>
        </div>

        <form onSubmit={handleSubmit} autoComplete="off" noValidate>
          <div className="form-group">
            <label htmlFor="staffEmail" className="form-label">Staff Email</label>
            <input
              id="staffEmail"
              type="email"
              className={`form-control ${error ? 'is-invalid' : ''}`}
              placeholder="staff@hospital.example"
              value={email}
              onChange={(e) => { setEmail(e.target.value); if (error) setError(''); }}
            />
          </div>

          <div className="form-group">
            <label htmlFor="staffPassword" className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                id="staffPassword"
                type={showPassword ? 'text' : 'password'}
                className={`form-control ${error ? 'is-invalid' : ''}`}
                placeholder="Enter password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); if (error) setError(''); }}
                style={{ paddingRight: '2.75rem' }}
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((v) => !v)}
                style={{
                  position: 'absolute',
                  right: '0.75rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--text-soft)',
                }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && (
            <div className="form-error" style={{ marginBottom: '1rem' }}>
              <AlertCircle size={15} /> <span>{error}</span>
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }}>
            <Lock size={17} />
            <span>Sign In as Staff</span>
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.25rem' }}>
          <Link to="/" className="btn btn-outline-brown" style={{ fontSize: '0.88rem' }}>
            <ArrowLeft size={16} />
            <span>Back to Hospital Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
