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
  const isRegister = defaultMode === 'register';

  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPass, setShowPass] = useState(false);

  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPass, setShowRegPass] = useState(false);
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

  return (
    <div className="container py-3 py-md-5">
      <div className="row justify-content-center">
        <div className="col-12 col-sm-10 col-md-7 col-lg-5">
          {success ? (
            <div className="alert alert-success alert-dismissible fade show rounded-4 border-0 shadow-sm p-3 mb-3 small" role="alert">
              <i className="fa-solid fa-circle-check me-2 text-success"></i> {success}
              <button type="button" className="btn-close" onClick={() => setSuccess('')} aria-label="Close"></button>
            </div>
          ) : null}

          <div
            className="card border-0 shadow-lg rounded-4 overflow-hidden"
            style={{ background: '#0b1528', border: '1px solid rgba(56, 189, 248, 0.28)' }}
          >
            {/* Unified Luxury Header */}
            <div
              className="p-3 p-sm-4 text-center text-white position-relative"
              style={{
                background: 'linear-gradient(135deg, #050c1a 0%, #0d2142 55%, #071529 100%)',
                borderBottom: '1px solid rgba(56, 189, 248, 0.22)',
              }}
            >
              <div className="d-flex justify-content-center mb-2">
                <S16BMark size={56} />
              </div>
              <div className="d-inline-flex align-items-center gap-1 mb-1">
                <span className="fw-black fs-4 text-white" style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900 }}>
                  S16
                </span>
                <span
                  className="fw-black px-2 rounded-2"
                  style={{
                    background: 'linear-gradient(135deg, #10b981, #06b6d4)',
                    color: '#04121f',
                    fontFamily: "'Outfit', sans-serif",
                    fontWeight: 900,
                    fontSize: '1.1rem',
                  }}
                >
                  B
                </span>
              </div>
              <h3 className="fw-bold mb-1 text-white" style={{ fontSize: '1.25rem', fontFamily: "'Outfit', sans-serif" }}>
                {isRegister ? 'Create Player Account' : 'Player Portal Login'}
              </h3>
              <p className="text-white-50 small mb-2">
                {isRegister
                  ? 'Join S16B in 15 seconds & start winning live payouts'
                  : 'Sign in to play Aviator, WinGo, Lottery & 10+ Live Games'}
              </p>
              <div className="d-flex flex-wrap justify-content-center gap-2">
                <span className="badge rounded-pill px-2 py-1" style={{ background: 'rgba(16, 185, 129, 0.16)', color: '#34d399', border: '1px solid rgba(16, 185, 129, 0.35)', fontSize: '0.66rem' }}>
                  <i className="fa-solid fa-bolt me-1"></i> Instant UPI
                </span>
                <span className="badge rounded-pill px-2 py-1" style={{ background: 'rgba(56, 189, 248, 0.16)', color: '#38bdf8', border: '1px solid rgba(56, 189, 248, 0.35)', fontSize: '0.66rem' }}>
                  <i className="fa-solid fa-shield-halved me-1"></i> 24x7 Secure
                </span>
                <span className="badge rounded-pill px-2 py-1" style={{ background: 'rgba(245, 158, 11, 0.16)', color: '#fbbf24', border: '1px solid rgba(245, 158, 11, 0.35)', fontSize: '0.66rem' }}>
                  <i className="fa-solid fa-trophy me-1"></i> Fast Cashout
                </span>
              </div>
            </div>

            <div className="card-body p-3 p-sm-4 bg-white">
              {/* Quick Mode Switcher */}
              <div className="row g-2 mb-3 p-1 rounded-pill bg-light border">
                <div className="col-6">
                  <Link
                    to="/login"
                    onClick={() => setError('')}
                    className={`btn btn-sm w-100 rounded-pill fw-bold py-2 ${
                      !isRegister ? 'text-white shadow-sm' : 'text-muted'
                    }`}
                    style={!isRegister ? { background: 'linear-gradient(135deg, #07142b, #0f284a)', border: '1px solid #0ea5e9' } : {}}
                  >
                    <i className="fa-solid fa-right-to-bracket me-1"></i> Login
                  </Link>
                </div>
                <div className="col-6">
                  <Link
                    to={refParam ? `/register?ref=${encodeURIComponent(refParam)}` : '/register'}
                    onClick={() => setError('')}
                    className={`btn btn-sm w-100 rounded-pill fw-bold py-2 ${
                      isRegister ? 'text-white shadow-sm' : 'text-muted'
                    }`}
                    style={isRegister ? { background: 'linear-gradient(135deg, #10b981, #0ea5e9)', border: 'none' } : {}}
                  >
                    <i className="fa-solid fa-user-plus me-1"></i> Register
                  </Link>
                </div>
              </div>

              {error ? (
                <div className="alert alert-danger alert-dismissible fade show rounded-3 border-0 shadow-sm p-2 px-3 mb-3 small text-start" role="alert">
                  <i className="fa-solid fa-triangle-exclamation me-2 text-danger"></i> {error}
                  <button type="button" className="btn-close" onClick={() => setError('')} aria-label="Close"></button>
                </div>
              ) : null}

              {isRegister ? (
                <form onSubmit={handleRegisterSubmit} className="text-start">
                  {refParam ? (
                    <div className="alert alert-warning border border-warning-subtle py-2 px-3 small rounded-3 mb-3 d-flex align-items-center gap-2">
                      <i className="fa-solid fa-gift text-warning"></i>
                      <div>
                        <span className="text-muted">Referral Applied:</span>{' '}
                        <strong className="text-dark font-monospace">{refParam}</strong>
                      </div>
                    </div>
                  ) : null}

                  <div className="mb-3">
                    <label htmlFor="regName" className="form-label fw-bold small text-muted mb-1">
                      Full Name <span className="text-danger">*</span>
                    </label>
                    <div className="input-group">
                      <span className="input-group-text bg-light text-muted">
                        <i className="fa-solid fa-user"></i>
                      </span>
                      <input
                        id="regName"
                        type="text"
                        className="form-control bg-light py-2"
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        required
                        placeholder="Enter your full name"
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label htmlFor="regPhone" className="form-label fw-bold small text-muted mb-1">
                      Mobile Number <span className="text-danger">*</span>
                    </label>
                    <div className="input-group">
                      <span className="input-group-text bg-light text-muted">
                        <i className="fa-solid fa-mobile-screen"></i>
                      </span>
                      <input
                        id="regPhone"
                        type="tel"
                        className="form-control bg-light py-2 font-monospace"
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                        required
                        placeholder="10-digit mobile number"
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label htmlFor="regEmail" className="form-label fw-bold small text-muted mb-1">
                      Email <span className="text-muted fw-normal">(Optional)</span>
                    </label>
                    <div className="input-group">
                      <span className="input-group-text bg-light text-muted">
                        <i className="fa-solid fa-envelope"></i>
                      </span>
                      <input
                        id="regEmail"
                        type="email"
                        className="form-control bg-light py-2"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        placeholder="email@example.com"
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label htmlFor="regPassword" className="form-label fw-bold small text-muted mb-1">
                      Password <span className="text-danger">*</span>
                    </label>
                    <div className="input-group">
                      <span className="input-group-text bg-light text-muted">
                        <i className="fa-solid fa-lock"></i>
                      </span>
                      <input
                        id="regPassword"
                        type={showRegPass ? 'text' : 'password'}
                        className="form-control bg-light py-2"
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        required
                        minLength={6}
                        placeholder="Minimum 6 characters"
                      />
                      <button
                        type="button"
                        className="btn btn-light border text-muted"
                        onClick={() => setShowRegPass((v) => !v)}
                        aria-label={showRegPass ? 'Hide password' : 'Show password'}
                      >
                        <i className={`fa-regular ${showRegPass ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                      </button>
                    </div>
                  </div>

                  <div className="mb-4">
                    <label htmlFor="regRef" className="form-label fw-bold small text-muted mb-1">
                      Referral Code <span className="text-muted fw-normal">(Optional)</span>
                    </label>
                    <div className="input-group">
                      <span className="input-group-text bg-light text-muted">
                        <i className="fa-solid fa-gift"></i>
                      </span>
                      <input
                        id="regRef"
                        type="text"
                        className="form-control bg-light py-2 font-monospace text-uppercase"
                        value={regRef}
                        onChange={(e) => setRegRef(e.target.value)}
                        placeholder="Optional referral code"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn w-100 py-3 rounded-pill fw-bold text-white shadow-sm"
                    style={{ background: 'linear-gradient(135deg, #10b981 0%, #0284c7 100%)', border: 'none', fontSize: '1rem' }}
                  >
                    <i className="fa-solid fa-user-plus me-2"></i>
                    {submitting ? 'Creating Account...' : 'Create Player Account'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleLoginSubmit} className="text-start">
                  <div className="mb-3">
                    <label htmlFor="loginInput" className="form-label fw-bold small text-muted mb-1">
                      Mobile Number / Email
                    </label>
                    <div className="input-group">
                      <span className="input-group-text bg-light text-muted">
                        <i className="fa-solid fa-mobile-screen"></i>
                      </span>
                      <input
                        type="text"
                        className="form-control bg-light py-2"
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
                    <label htmlFor="passwordInput" className="form-label fw-bold small text-muted mb-1">
                      Password
                    </label>
                    <div className="input-group">
                      <span className="input-group-text bg-light text-muted">
                        <i className="fa-solid fa-lock"></i>
                      </span>
                      <input
                        type={showPass ? 'text' : 'password'}
                        className="form-control bg-light py-2"
                        id="passwordInput"
                        name="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        required
                      />
                      <button
                        type="button"
                        className="btn btn-light border text-muted"
                        onClick={() => setShowPass((v) => !v)}
                        aria-label={showPass ? 'Hide password' : 'Show password'}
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
                        Keep me logged in
                      </label>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn w-100 py-3 rounded-pill fw-bold text-white shadow-sm"
                    style={{ background: 'linear-gradient(135deg, #07142b 0%, #0284c7 60%, #10b981 100%)', border: 'none', fontSize: '1rem' }}
                  >
                    <i className="fa-solid fa-arrow-right-to-bracket me-2"></i>
                    {submitting ? 'Logging in...' : 'Login to Play'}
                  </button>
                </form>
              )}

              <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mt-4 pt-3 border-top small">
                <a
                  href="https://t.me/S16BGamingOfficial"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-decoration-none fw-semibold text-primary"
                >
                  <i className="fa-brands fa-telegram me-1"></i> Official Telegram
                </a>
                <a href={ADMIN_PORTAL_URL} target="_blank" rel="noopener noreferrer" className="text-muted text-decoration-none">
                  <i className="fa-solid fa-shield-halved me-1 text-secondary"></i> Admin Portal &rarr;
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
