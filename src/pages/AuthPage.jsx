import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { S16BMark } from '../components/S16BLogo';
import { apiFetch } from '../utils/api';
import { swalToast } from '../utils/swal';

export default function AuthPage({ defaultMode = 'login' }) {
  const { loginSuccess } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const refParam = searchParams.get('ref') || '';

  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPass, setShowPass] = useState(false);

  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRef, setRegRef] = useState(refParam);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const ADMIN_PORTAL_URL = import.meta.env.VITE_ADMIN_URL || 'http://localhost:5174';

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);
    const { ok, data } = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ login, password, remember }),
    });
    setSubmitting(false);

    if (ok && data.success) {
      loginSuccess(data.token, data.user, data.message || `Welcome back, ${data.user?.name || 'Player'}!`);
      navigate('/');
    } else {
      const msg = data?.message || 'Invalid credentials';
      setError(msg);
      swalToast(msg, 'error');
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (regPhone.trim().length < 10) {
      setError('Please enter a valid 10+ digit mobile number.');
      return;
    }
    if (regPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setSubmitting(true);
    const { ok, data } = await apiFetch('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: regName,
        phone: regPhone,
        email: regEmail || undefined,
        password: regPassword,
        referral_code: regRef || undefined,
      }),
    });
    setSubmitting(false);

    if (ok && data.success) {
      loginSuccess(data.token, data.user, data.message || 'Account registered! Deposit balance via Wallet to play.');
      navigate('/');
    } else {
      const msg = data?.message || 'Registration failed';
      setError(msg);
      swalToast(msg, 'error');
    }
  };

  if (defaultMode === 'register') {
    return (
      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-md-6 col-lg-5">
            <div className="card border-0 shadow-lg rounded-4 overflow-hidden">
              <div className="p-4 text-white text-center" style={{ background: 'linear-gradient(135deg, #09192f 0%, #153965 100%)' }}>
                <div className="mb-2 d-flex justify-content-center">
                  <S16BMark size={54} />
                </div>
                <h4 className="fw-bold mb-1">Player Registration</h4>
                <p className="text-white-50 small mb-0">Create your S16B player account instantly</p>
              </div>

              <div className="card-body p-4 p-md-5 bg-white">
                {error ? (
                  <div className="alert alert-danger alert-dismissible fade show rounded-4 border-0 shadow-sm p-3 mb-4 small text-start" role="alert">
                    <i className="fa-solid fa-triangle-exclamation me-2 text-danger"></i> {error}
                    <button type="button" className="btn-close" onClick={() => setError('')} aria-label="Close"></button>
                  </div>
                ) : null}

                {refParam ? (
                  <div className="alert alert-warning border border-warning-subtle py-2 px-3 small rounded-3 mb-4 text-start d-flex align-items-center gap-2">
                    <i className="fa-solid fa-gift text-warning fs-5"></i>
                    <div>
                      <span className="text-muted">Referral Applied:</span>{' '}
                      <strong className="text-dark font-monospace">{refParam}</strong>
                    </div>
                  </div>
                ) : null}

                <form onSubmit={handleRegisterSubmit} className="text-start mb-3">
                  <div className="mb-3">
                    <label className="form-label fw-bold small text-muted mb-1">Full Name</label>
                    <input type="text" className="form-control" value={regName} onChange={(e) => setRegName(e.target.value)} required placeholder="Your Name" />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-bold small text-muted mb-1">Mobile Number</label>
                    <input type="text" className="form-control" value={regPhone} onChange={(e) => setRegPhone(e.target.value)} required placeholder="10-digit mobile" />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-bold small text-muted mb-1">Email (optional)</label>
                    <input type="email" className="form-control" value={regEmail} onChange={(e) => setRegEmail(e.target.value)} placeholder="email@example.com" />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-bold small text-muted mb-1">Password</label>
                    <input type="password" className="form-control" value={regPassword} onChange={(e) => setRegPassword(e.target.value)} required minLength={6} placeholder="Min 6 chars" />
                  </div>
                  <div className="mb-4">
                    <label className="form-label fw-bold small text-muted mb-1">Referral Code (optional)</label>
                    <input type="text" className="form-control" value={regRef} onChange={(e) => setRegRef(e.target.value)} placeholder="Optional referral code" />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn btn-primary w-100 py-3 rounded-pill fw-bold shadow-sm"
                    style={{ background: 'linear-gradient(135deg, #0077b6 0%, #0096c7 100%)', border: 'none' }}
                  >
                    {submitting ? 'Creating Account...' : 'Create Player Account'}
                  </button>
                </form>

                <div className="pt-3 border-top text-center">
                  <span className="text-muted small">Already have an account?</span>
                  <Link to="/login" className="text-decoration-none fw-bold small text-primary ms-1">
                    Login Here &rarr;
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5 col-xl-4">
          {success ? (
            <div className="alert alert-success alert-dismissible fade show rounded-4 border-0 shadow-sm p-3 mb-4 small" role="alert">
              <i className="fa-solid fa-circle-check me-2 text-success"></i> {success}
              <button type="button" className="btn-close" onClick={() => setSuccess('')} aria-label="Close"></button>
            </div>
          ) : null}

          {error ? (
            <div className="alert alert-danger alert-dismissible fade show rounded-4 border-0 shadow-sm p-3 mb-4 small" role="alert">
              <i className="fa-solid fa-triangle-exclamation me-2 text-danger"></i> {error}
              <button type="button" className="btn-close" onClick={() => setError('')} aria-label="Close"></button>
            </div>
          ) : null}

          <div className="card border-0 shadow-lg rounded-4 overflow-hidden">
            <div className="p-4 text-center text-white position-relative" style={{ background: 'linear-gradient(135deg, #09192f 0%, #153965 100%)' }}>
              <div className="mb-2 d-flex justify-content-center">
                <S16BMark size={52} />
              </div>
              <span className="badge bg-success bg-opacity-75 text-white px-3 py-1 rounded-pill mb-2 small fw-bold">
                <i className="fa-solid fa-gamepad me-1"></i> PLAYER PORTAL
              </span>
              <h3 className="fw-bold mb-1">Player Login</h3>
              <p className="text-white-50 small mb-0">Enter your details to bet, play &amp; win live payouts</p>
            </div>

            <div className="card-body p-4 bg-white">
              <form onSubmit={handleLoginSubmit}>
                <div className="mb-3">
                  <label htmlFor="loginInput" className="form-label fw-bold small text-muted">
                    Mobile Number / Email
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0 text-muted">
                      <i className="fa-solid fa-mobile-screen"></i>
                    </span>
                    <input
                      type="text"
                      className="form-control bg-light border-start-0 py-2"
                      id="loginInput"
                      name="login"
                      value={login}
                      onChange={(e) => setLogin(e.target.value)}
                      placeholder="Enter mobile or email"
                      required
                      autoFocus
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label htmlFor="passwordInput" className="form-label fw-bold small text-muted">
                    Password
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0 text-muted">
                      <i className="fa-solid fa-lock"></i>
                    </span>
                    <input
                      type={showPass ? 'text' : 'password'}
                      className="form-control bg-light border-start-0 border-end-0 py-2"
                      id="passwordInput"
                      name="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                    />
                    <button
                      type="button"
                      className="input-group-text bg-light border-start-0 text-muted"
                      onClick={() => setShowPass((v) => !v)}
                    >
                      <i className={`fa-regular ${showPass ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                    </button>
                  </div>
                </div>

                <div className="d-flex align-items-center justify-content-between mb-4">
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="rememberMe"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                    />
                    <label className="form-check-label small text-muted" htmlFor="rememberMe">
                      Remember me
                    </label>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-primary w-100 py-3 rounded-pill fw-bold shadow-sm"
                  style={{ background: 'linear-gradient(135deg, #0077b6 0%, #0096c7 100%)', border: 'none', fontSize: '1rem' }}
                >
                  <i className="fa-solid fa-arrow-right-to-bracket me-2"></i>
                  {submitting ? 'Logging in...' : 'Login to Play'}
                </button>
              </form>

              <div className="text-center mt-4 pt-3 border-top">
                <span className="text-muted small">Don&apos;t have an account?</span>
                <Link to="/register" className="text-decoration-none fw-bold small text-primary ms-1">
                  Register New Account &rarr;
                </Link>
              </div>

              <div className="text-center mt-3 pt-2">
                <a href={ADMIN_PORTAL_URL} target="_blank" rel="noopener noreferrer" className="text-muted small text-decoration-none">
                  <i className="fa-solid fa-shield-halved me-1 text-secondary"></i> Administrator Portal Login &rarr;
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
