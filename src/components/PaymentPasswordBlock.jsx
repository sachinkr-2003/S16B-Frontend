import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../utils/api';
import { swalToast } from '../utils/swal';

/** Inline payment password verifier or first-time creator for Deposit/Withdraw forms. */
export default function PaymentPasswordBlock({
  hasPaymentPassword,
  paymentPassword,
  onChange,
  errorText = '',
  inputId = 'paymentVerifyPass',
}) {
  const { refreshMe } = useAuth();
  const [showPin, setShowPin] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [confPin, setConfPin] = useState('');
  const [creating, setCreating] = useState(false);

  const handleQuickCreate = async () => {
    if (newPin.length < 4 || newPin.length > 20) {
      swalToast('Payment password must be 4 to 20 characters.', 'error');
      return;
    }
    if (newPin !== confPin) {
      swalToast('Payment password and confirmation do not match.', 'error');
      return;
    }
    setCreating(true);
    try {
      const { ok, data } = await apiFetch('/api/auth/payment-password', {
        method: 'POST',
        body: JSON.stringify({
          payment_password: newPin,
          confirm_payment_password: confPin,
        }),
      });
      if (ok && data?.success) {
        await refreshMe();
        onChange(newPin);
        setNewPin('');
        setConfPin('');
        swalToast('Payment password created & verified!', 'success');
      } else {
        swalToast(data?.message || 'Failed to create payment password.', 'error');
      }
    } finally {
      setCreating(false);
    }
  };

  if (!hasPaymentPassword) {
    return (
      <div className="col-12">
        <div className="border border-warning rounded-4 p-3 bg-warning bg-opacity-10">
          <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
            <span className="fw-bold small text-dark">
              <i className="fa-solid fa-shield-halved text-warning me-1"></i> Create Your Payment Password First
            </span>
            <span className="badge bg-warning text-dark rounded-pill small">Required</span>
          </div>
          <p className="text-muted small mb-2">
            Set a Payment Password (4–20 characters or PIN) once. You will enter it to verify every Deposit &amp; Withdrawal.
          </p>
          <div className="row g-2 align-items-end">
            <div className="col-sm-4">
              <label className="form-label small fw-bold text-muted mb-1">New Payment Password</label>
              <input
                type="password"
                className="form-control form-control-sm bg-white"
                placeholder="4–20 chars / PIN"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
              />
            </div>
            <div className="col-sm-4">
              <label className="form-label small fw-bold text-muted mb-1">Confirm Password</label>
              <input
                type="password"
                className="form-control form-control-sm bg-white"
                placeholder="Re-enter password"
                value={confPin}
                onChange={(e) => setConfPin(e.target.value)}
              />
            </div>
            <div className="col-sm-4">
              <button
                type="button"
                disabled={creating}
                onClick={handleQuickCreate}
                className="btn btn-warning btn-sm w-100 fw-bold text-dark py-2 rounded-3"
              >
                <i className="fa-solid fa-lock me-1"></i>
                {creating ? 'Saving...' : 'Save Payment Password'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="col-12">
      <div className="p-3 rounded-3 border border-success-subtle bg-light">
        <div className="d-flex align-items-center justify-content-between mb-1">
          <label htmlFor={inputId} className="form-label fw-bold small text-dark mb-0">
            <i className="fa-solid fa-shield-check text-success me-1"></i> Verify Payment Password{' '}
            <span className="text-danger">*</span>
          </label>
          <Link to="/security" className="small text-decoration-none fw-bold text-primary">
            Change / Forgot?
          </Link>
        </div>
        <div className="input-group">
          <span className="input-group-text bg-white text-success">
            <i className="fa-solid fa-key"></i>
          </span>
          <input
            id={inputId}
            type={showPin ? 'text' : 'password'}
            className={`form-control bg-white ${errorText ? 'is-invalid' : ''}`}
            placeholder="Enter your Payment Password to confirm"
            value={paymentPassword}
            onChange={(e) => onChange(e.target.value)}
            required
          />
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={() => setShowPin((v) => !v)}
            aria-label={showPin ? 'Hide payment password' : 'Show payment password'}
          >
            <i className={`fa-solid ${showPin ? 'fa-eye-slash' : 'fa-eye'}`}></i>
          </button>
        </div>
        {errorText ? <div className="text-danger small mt-1">{errorText}</div> : null}
        <div className="form-text small">Payment will only complete after verifying your Payment Password.</div>
      </div>
    </div>
  );
}
