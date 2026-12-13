import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../utils/api';
import { swalAlert, swalToast } from '../utils/swal';

function PasswordInput({ id, label, value, onChange, placeholder, required = true, minLength = 4 }) {
  const [show, setShow] = useState(false);
  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label fw-bold small text-muted mb-1">
        {label} {required ? <span className="text-danger">*</span> : null}
      </label>
      <div className="input-group">
        <span className="input-group-text bg-light text-muted">
          <i className="fa-solid fa-lock"></i>
        </span>
        <input
          id={id}
          type={show ? 'text' : 'password'}
          className="form-control bg-light py-2"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          minLength={minLength}
          required={required}
        />
        <button
          type="button"
          className="btn btn-light border text-muted"
          onClick={() => setShow((v) => !v)}
          aria-label={show ? 'Hide password' : 'Show password'}
        >
          <i className={`fa-solid ${show ? 'fa-eye-slash' : 'fa-eye'}`}></i>
        </button>
      </div>
    </div>
  );
}

export default function SecurityPage() {
  const { user, refreshMe } = useAuth();

  // Change Login Password state
  const [curPass, setCurPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confPass, setConfPass] = useState('');
  const [savingLogin, setSavingLogin] = useState(false);

  // Payment Password state
  const [verifyMode, setVerifyMode] = useState('payment'); // 'payment' | 'login'
  const [curPayPass, setCurPayPass] = useState('');
  const [loginVerifyPass, setLoginVerifyPass] = useState('');
  const [newPayPass, setNewPayPass] = useState('');
  const [confPayPass, setConfPayPass] = useState('');
  const [savingPay, setSavingPay] = useState(false);

  if (!user) {
    return (
      <div className="container py-5 text-center">
        <div className="card border-0 shadow-sm rounded-4 p-4 mx-auto" style={{ maxWidth: '460px' }}>
          <p className="text-muted mb-3">Please login to manage your account and payment passwords.</p>
          <Link to="/login" className="btn btn-primary rounded-pill px-4 fw-bold">
            Login Now
          </Link>
        </div>
      </div>
    );
  }

  const hasPayPass = Boolean(user.has_payment_password);

  const handleLoginPasswordSubmit = async (e) => {
    e.preventDefault();
    if (newPass.length < 6) {
      swalToast('New password must be at least 6 characters.', 'error');
      return;
    }
    if (newPass !== confPass) {
      swalToast('New password and confirm password do not match.', 'error');
      return;
    }
    setSavingLogin(true);
    try {
      const { ok, data } = await apiFetch('/api/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({
          current_password: curPass,
          new_password: newPass,
          confirm_password: confPass,
        }),
      });
      if (ok && data?.success) {
        swalAlert({ title: 'Password Changed', text: data.message, icon: 'success' });
        setCurPass('');
        setNewPass('');
        setConfPass('');
      } else {
        swalToast(data?.message || 'Could not update login password.', 'error');
      }
    } finally {
      setSavingLogin(false);
    }
  };

  const handlePaymentPasswordSubmit = async (e) => {
    e.preventDefault();
    if (newPayPass.length < 4 || newPayPass.length > 20) {
      swalToast('Payment password must be between 4 and 20 characters.', 'error');
      return;
    }
    if (newPayPass !== confPayPass) {
      swalToast('Payment password and confirmation do not match.', 'error');
      return;
    }
    setSavingPay(true);
    try {
      const payload = {
        payment_password: newPayPass,
        confirm_payment_password: confPayPass,
      };
      if (hasPayPass) {
        if (verifyMode === 'payment') payload.current_payment_password = curPayPass;
        else payload.login_password = loginVerifyPass;
      }

      const { ok, data } = await apiFetch('/api/auth/payment-password', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      if (ok && data?.success) {
        await refreshMe();
        swalAlert({ title: 'Payment Password Saved', text: data.message, icon: 'success' });
        setCurPayPass('');
        setLoginVerifyPass('');
        setNewPayPass('');
        setConfPayPass('');
      } else {
        swalToast(data?.message || 'Could not save payment password.', 'error');
      }
    } finally {
      setSavingPay(false);
    }
  };

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
        <div>
          <h4 className="fw-bold text-dark mb-1">
            <i className="fa-solid fa-shield-halved text-primary me-2"></i>Account &amp; Payment Security
          </h4>
          <p className="text-muted small mb-0">
            Update your login password and manage your transaction payment password
          </p>
        </div>
        <div className="d-flex gap-2">
          <Link to="/wallet/deposit" className="btn btn-sm btn-outline-success rounded-pill fw-bold px-3">
            <i className="fa-solid fa-plus-circle me-1"></i> Deposit
          </Link>
          <Link to="/wallet/withdraw" className="btn btn-sm btn-outline-warning rounded-pill fw-bold px-3 text-dark">
            <i className="fa-solid fa-arrow-up-from-bracket me-1"></i> Withdraw
          </Link>
        </div>
      </div>

      <div className="row g-4">
        {/* Card 1: Change Login Password */}
        <div className="col-lg-6">
          <div className="card border-0 shadow-sm rounded-4 overflow-hidden h-100">
            <div className="card-header bg-white py-3 px-4 border-bottom d-flex align-items-center justify-content-between">
              <h6 className="fw-bold mb-0 text-dark">
                <i className="fa-solid fa-key text-primary me-2"></i>Change Login Password
              </h6>
              <span className="badge bg-primary-subtle text-primary rounded-pill px-2 py-1 small">Account Access</span>
            </div>
            <div className="card-body p-4">
              <form onSubmit={handleLoginPasswordSubmit}>
                <PasswordInput
                  id="curLoginPass"
                  label="Current Login Password"
                  value={curPass}
                  onChange={setCurPass}
                  placeholder="Enter current password"
                  minLength={1}
                />
                <PasswordInput
                  id="newLoginPass"
                  label="New Login Password"
                  value={newPass}
                  onChange={setNewPass}
                  placeholder="Minimum 6 characters"
                  minLength={6}
                />
                <PasswordInput
                  id="confLoginPass"
                  label="Confirm New Password"
                  value={confPass}
                  onChange={setConfPass}
                  placeholder="Re-enter new password"
                  minLength={6}
                />
                <button
                  type="submit"
                  disabled={savingLogin}
                  className="btn btn-primary w-100 py-2 rounded-pill fw-bold mt-2"
                >
                  <i className="fa-solid fa-check-circle me-2"></i>
                  {savingLogin ? 'Updating...' : 'Update Login Password'}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Card 2: Create / Update Payment Password */}
        <div className="col-lg-6">
          <div className="card border-0 shadow-sm rounded-4 overflow-hidden h-100">
            <div className="card-header bg-white py-3 px-4 border-bottom d-flex align-items-center justify-content-between">
              <h6 className="fw-bold mb-0 text-dark">
                <i className="fa-solid fa-vault text-success me-2"></i>
                {hasPayPass ? 'Update / Reset Payment Password' : 'Create Payment Password'}
              </h6>
              <span
                className={`badge rounded-pill px-2 py-1 small ${
                  hasPayPass ? 'bg-success-subtle text-success' : 'bg-warning-subtle text-warning-emphasis'
                }`}
              >
                {hasPayPass ? 'Active ✓' : 'Not Set'}
              </span>
            </div>
            <div className="card-body p-4">
              <div className="alert alert-info border-0 rounded-3 p-3 small mb-3">
                <i className="fa-solid fa-circle-info me-1"></i>
                Your <strong>Payment Password</strong> protects every Deposit &amp; Withdrawal request. Keep it private (4–20 characters or PIN).
              </div>

              <form onSubmit={handlePaymentPasswordSubmit}>
                {hasPayPass ? (
                  <>
                    <div className="btn-group w-100 mb-3" role="group">
                      <button
                        type="button"
                        className={`btn btn-sm fw-bold ${verifyMode === 'payment' ? 'btn-dark' : 'btn-outline-secondary'}`}
                        onClick={() => setVerifyMode('payment')}
                      >
                        Use Current Payment Password
                      </button>
                      <button
                        type="button"
                        className={`btn btn-sm fw-bold ${verifyMode === 'login' ? 'btn-dark' : 'btn-outline-secondary'}`}
                        onClick={() => setVerifyMode('login')}
                      >
                        Forgot? Use Login Password
                      </button>
                    </div>

                    {verifyMode === 'payment' ? (
                      <PasswordInput
                        id="curPayPass"
                        label="Current Payment Password"
                        value={curPayPass}
                        onChange={setCurPayPass}
                        placeholder="Enter current payment password"
                        minLength={4}
                      />
                    ) : (
                      <PasswordInput
                        id="loginVerifyPayPass"
                        label="Account Login Password"
                        value={loginVerifyPass}
                        onChange={setLoginVerifyPass}
                        placeholder="Verify using your login password"
                        minLength={1}
                      />
                    )}
                  </>
                ) : null}

                <PasswordInput
                  id="newPayPass"
                  label={hasPayPass ? 'New Payment Password' : 'Set Payment Password'}
                  value={newPayPass}
                  onChange={setNewPayPass}
                  placeholder="Enter 4–20 digit PIN or password"
                  minLength={4}
                />
                <PasswordInput
                  id="confPayPass"
                  label="Confirm Payment Password"
                  value={confPayPass}
                  onChange={setConfPayPass}
                  placeholder="Re-enter payment password"
                  minLength={4}
                />

                <button
                  type="submit"
                  disabled={savingPay}
                  className="btn btn-success w-100 py-2 rounded-pill fw-bold mt-2"
                >
                  <i className="fa-solid fa-shield-check me-2"></i>
                  {savingPay
                    ? 'Saving...'
                    : hasPayPass
                    ? 'Update Payment Password'
                    : 'Create Payment Password'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
