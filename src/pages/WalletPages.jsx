import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import PaymentPasswordBlock from '../components/PaymentPasswordBlock';
import { apiFetch, uploadUrl } from '../utils/api';
import { swalAlert, swalToast } from '../utils/swal';

function fmtIst(dtStr) {
  if (!dtStr) return '--';
  return new Date(dtStr).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

function fmtCurrency(v) {
  return Number(v || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function copyWithFallback(text, key, setCopiedKey) {
  if (!text) return;
  const val = String(text);
  const done = () => {
    setCopiedKey(key);
    setTimeout(() => setCopiedKey((prev) => (prev === key ? '' : prev)), 2200);
  };
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(val).then(done).catch(() => {
      try {
        const ta = document.createElement('textarea');
        ta.value = val;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        done();
      } catch {
        // ignore
      }
    });
  } else {
    try {
      const ta = document.createElement('textarea');
      ta.value = val;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      done();
    } catch {
      // ignore
    }
  }
}

export function DepositPage() {
  const { user, setBalance } = useAuth();
  const [info, setInfo] = useState(null);
  const [selectedQr, setSelectedQr] = useState(null);
  const [amount, setAmount] = useState('');
  const [utr, setUtr] = useState('');
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [paymentPassword, setPaymentPassword] = useState('');
  const [msg, setMsg] = useState(null);
  const [fieldErr, setFieldErr] = useState({});
  const [loading, setLoading] = useState(false);
  const [copiedKey, setCopiedKey] = useState('');

  const loadInfo = useCallback(async () => {
    const { ok, data } = await apiFetch('/api/wallet/deposit');
    if (ok && data.success) {
      setInfo(data);
      setBalance(data.balance);
      if (data.payment_qrs?.length) {
        setSelectedQr((prev) => (prev ? data.payment_qrs.find((x) => x.id === prev.id) : null) || data.payment_qrs[0]);
      } else {
        setSelectedQr(null);
      }
    }
  }, [setBalance]);

  useEffect(() => {
    if (user) loadInfo();
  }, [user, loadInfo]);

  if (!user) {
    return (
      <div className="container py-5 text-center">
        <div className="card border-0 shadow-sm rounded-4 p-4 mx-auto" style={{ maxWidth: '460px' }}>
          <p className="text-muted mb-3">Please login to deposit funds into your wallet.</p>
          <Link to="/login" className="btn btn-primary rounded-pill px-4 fw-bold">
            Login Now
          </Link>
        </div>
      </div>
    );
  }

  const minDep = Number(info?.min_deposit ?? 100);
  const maxDep = Number(info?.max_deposit ?? 50000);

  const handleFileChange = (e) => {
    const f = e.target.files?.[0] || null;
    setFile(f);
    if (f) {
      setPreviewUrl(URL.createObjectURL(f));
      setFieldErr((p) => ({ ...p, screenshot: '' }));
    } else {
      setPreviewUrl('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg(null);
    const errs = {};
    const amtNum = Number(amount);
    if (!Number.isFinite(amtNum) || amtNum < minDep || amtNum > maxDep) {
      errs.amount = `Amount must be between ₹${minDep} and ₹${maxDep}.`;
    }
    if (utr.trim().length < 8 || utr.trim().length > 30) {
      errs.utr = 'UTR / Reference number must be 8 to 30 characters.';
    }
    if (!file) {
      errs.screenshot = 'Please upload your payment screenshot receipt.';
    }
    const hasPayPass = Boolean(user?.has_payment_password || info?.has_payment_password);
    if (!hasPayPass) {
      errs.paymentPassword = 'Please create your Payment Password first.';
    } else if (!paymentPassword.trim()) {
      errs.paymentPassword = 'Please enter your Payment Password to verify this deposit.';
    }
    if (Object.keys(errs).length > 0) {
      setFieldErr(errs);
      if (errs.paymentPassword) swalToast(errs.paymentPassword, 'error');
      return;
    }
    setFieldErr({});
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('amount', amount);
      fd.append('utr_number', utr.trim());
      fd.append('payment_password', paymentPassword);
      if (selectedQr) {
        fd.append('payment_qr_id', selectedQr.id);
        fd.append('payment_platform', selectedQr.platform_name);
      } else {
        fd.append('payment_platform', 'UPI');
      }
      if (file) fd.append('screenshot', file);

      const { ok, data } = await apiFetch('/api/wallet/deposit', { method: 'POST', body: fd });
      const resMsg = data?.message || (ok ? 'Deposit submitted!' : 'Deposit submission failed.');
      setMsg({ type: ok && data.success ? 'success' : 'error', text: resMsg });
      if (ok && data.success) {
        swalAlert({ title: 'Deposit Submitted', text: resMsg, icon: 'success' });
        setAmount('');
        setUtr('');
        setFile(null);
        setPreviewUrl('');
        setPaymentPassword('');
        loadInfo();
      } else {
        swalToast(resMsg, 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  const activeQrUrl = uploadUrl(selectedQr?.qr_code_url || info?.default_qr_url);
  const activeUpiId = selectedQr?.upi_id || info?.upi_id || 'lottery@upi';
  const activePayee = selectedQr?.upi_name || info?.business_name || info?.upi_name || 'Official Merchant';
  const hasBank = Boolean(info?.bank_name || info?.bank_account_number || info?.bank_ifsc);

  return (
    <div className="container py-4">
      <div className="row g-4">
        {/* Left Column: Admin QR Code & UPI Details */}
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm rounded-4 overflow-hidden h-100">
            <div className="p-4 text-white text-center" style={{ background: 'linear-gradient(135deg, #09192f 0%, #153965 100%)' }}>
              <div className="d-inline-flex p-3 rounded-circle bg-white bg-opacity-10 mb-2">
                <i className="fa-solid fa-qrcode text-info fs-3"></i>
              </div>
              <h5 className="fw-bold mb-1">Scan &amp; Pay via UPI</h5>
              <p className="text-white-50 small mb-0">Use GPay, PhonePe, Paytm, or any UPI App</p>
            </div>

            <div className="card-body p-4 text-center">
              <div className="mb-3 text-start">
                <label className="form-label fw-bold text-dark small d-flex align-items-center justify-content-between mb-2">
                  <span>
                    <i className="fa-solid fa-layer-group text-primary me-1"></i> 1. Choose Payment Platform:
                  </span>
                  <span className="badge bg-primary-subtle text-primary small px-2 py-1 rounded-pill">
                    {selectedQr?.platform_name || 'Default UPI'}
                  </span>
                </label>

                {info?.payment_qrs?.length > 0 ? (
                  <div className="d-flex flex-wrap gap-2 justify-content-center">
                    {info.payment_qrs.map((q) => (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setSelectedQr(q)}
                        className={`btn btn-sm rounded-pill fw-semibold px-3 py-2 d-flex align-items-center gap-2 ${
                          selectedQr?.id === q.id ? 'btn-primary active shadow-sm' : 'btn-outline-secondary'
                        }`}
                      >
                        <i className={q.icon_class || 'fa-solid fa-qrcode'}></i>
                        <span>{q.platform_name}</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="d-flex flex-wrap gap-2 justify-content-center">
                    <span className="badge bg-light text-dark border px-3 py-2 rounded-pill">
                      <i className="fa-brands fa-google-pay text-primary me-1"></i> GPay
                    </span>
                    <span className="badge bg-light text-dark border px-3 py-2 rounded-pill">
                      <i className="fa-solid fa-mobile-screen-button text-primary me-1"></i> PhonePe
                    </span>
                    <span className="badge bg-light text-dark border px-3 py-2 rounded-pill">
                      <i className="fa-solid fa-wallet text-info me-1"></i> Paytm
                    </span>
                    <span className="badge bg-light text-dark border px-3 py-2 rounded-pill">
                      <i className="fa-solid fa-building-columns text-success me-1"></i> BHIM
                    </span>
                  </div>
                )}
              </div>

              <div className="p-3 bg-light rounded-4 d-inline-block border shadow-sm mb-2">
                {activeQrUrl ? (
                  <img src={activeQrUrl} alt="UPI QR Code" className="img-fluid rounded-3" style={{ maxHeight: '250px', width: 'auto' }} />
                ) : (
                  <div className="p-4 text-muted small">Loading QR Code...</div>
                )}
              </div>

              <div className="small text-muted mb-3">
                <span className="badge bg-light text-dark border px-2 py-1">
                  <i className="fa-solid fa-shield-halved text-success me-1"></i> Payee: <strong>{activePayee}</strong>
                </span>
              </div>

              <div className="bg-light p-3 rounded-3 border d-flex align-items-center justify-content-between mb-3">
                <div className="text-start overflow-hidden">
                  <div className="text-muted" style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' }}>
                    Official UPI ID
                  </div>
                  <div className="fw-bold font-monospace text-dark text-truncate">{activeUpiId}</div>
                </div>
                <button
                  type="button"
                  className={`btn btn-sm rounded-pill px-3 flex-shrink-0 ${
                    copiedKey === 'upi' ? 'btn-success text-white' : 'btn-outline-primary'
                  }`}
                  onClick={() => copyWithFallback(activeUpiId, 'upi', setCopiedKey)}
                >
                  <i className={`fa-solid ${copiedKey === 'upi' ? 'fa-check' : 'fa-copy'} me-1`}></i>
                  {copiedKey === 'upi' ? 'Copied!' : 'Copy'}
                </button>
              </div>

              {hasBank ? (
                <div className="card border border-primary-subtle rounded-3 text-start mb-3 bg-light shadow-sm">
                  <div className="card-header bg-white py-2 px-3 border-bottom d-flex align-items-center justify-content-between">
                    <span className="fw-bold small text-primary">
                      <i className="fa-solid fa-building-columns me-1"></i> Bank Account Transfer (IMPS/NEFT)
                    </span>
                    <span className="badge bg-success-subtle text-success small">Available</span>
                  </div>
                  <div className="p-3">
                    {info?.business_name || info?.upi_name ? (
                      <div className="d-flex justify-content-between align-items-center mb-2 pb-2 border-bottom">
                        <span className="text-muted small">Business / Payee:</span>
                        <div className="d-flex align-items-center gap-1">
                          <strong className="text-dark small">{info.business_name || info.upi_name}</strong>
                          <button
                            type="button"
                            className={`btn btn-sm rounded-pill py-0 px-2 ${
                              copiedKey === 'payee' ? 'btn-success text-white' : 'btn-outline-primary'
                            }`}
                            style={{ fontSize: '0.72rem' }}
                            onClick={() => copyWithFallback(info.business_name || info.upi_name, 'payee', setCopiedKey)}
                          >
                            {copiedKey === 'payee' ? 'Copied!' : 'Copy'}
                          </button>
                        </div>
                      </div>
                    ) : null}
                    {info?.bank_name ? (
                      <div className="d-flex justify-content-between align-items-center mb-2 pb-2 border-bottom">
                        <span className="text-muted small">Bank Name:</span>
                        <strong className="text-dark small">{info.bank_name}</strong>
                      </div>
                    ) : null}
                    {info?.bank_account_number ? (
                      <div className="d-flex justify-content-between align-items-center mb-2 pb-2 border-bottom">
                        <span className="text-muted small">Account Number:</span>
                        <div className="d-flex align-items-center gap-1">
                          <strong className="text-dark font-monospace">{info.bank_account_number}</strong>
                          <button
                            type="button"
                            className={`btn btn-sm rounded-pill py-0 px-2 ${
                              copiedKey === 'acc' ? 'btn-success text-white' : 'btn-outline-primary'
                            }`}
                            style={{ fontSize: '0.72rem' }}
                            onClick={() => copyWithFallback(info.bank_account_number, 'acc', setCopiedKey)}
                          >
                            {copiedKey === 'acc' ? 'Copied!' : 'Copy'}
                          </button>
                        </div>
                      </div>
                    ) : null}
                    {info?.bank_ifsc ? (
                      <div className="d-flex justify-content-between align-items-center">
                        <span className="text-muted small">IFSC Code:</span>
                        <div className="d-flex align-items-center gap-1">
                          <strong className="text-dark font-monospace text-uppercase">{info.bank_ifsc}</strong>
                          <button
                            type="button"
                            className={`btn btn-sm rounded-pill py-0 px-2 ${
                              copiedKey === 'ifsc' ? 'btn-success text-white' : 'btn-outline-primary'
                            }`}
                            style={{ fontSize: '0.72rem' }}
                            onClick={() => copyWithFallback(info.bank_ifsc, 'ifsc', setCopiedKey)}
                          >
                            {copiedKey === 'ifsc' ? 'Copied!' : 'Copy'}
                          </button>
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>
              ) : null}

              <div className="row g-2 text-center small mb-3">
                <div className="col-6">
                  <div className="p-2 border rounded-3 bg-light">
                    <div className="text-muted" style={{ fontSize: '0.7rem' }}>MIN DEPOSIT</div>
                    <div className="fw-bold text-success">₹{fmtCurrency(minDep)}</div>
                  </div>
                </div>
                <div className="col-6">
                  <div className="p-2 border rounded-3 bg-light">
                    <div className="text-muted" style={{ fontSize: '0.7rem' }}>MAX DEPOSIT</div>
                    <div className="fw-bold text-primary">₹{fmtCurrency(maxDep)}</div>
                  </div>
                </div>
              </div>

              <div className="text-start alert alert-info border-0 rounded-3 p-3 small mb-0">
                <div className="fw-bold mb-1">
                  <i className="fa-solid fa-list-check me-1"></i> How to Deposit:
                </div>
                <ol className="ps-3 mb-0">
                  <li>Scan QR, copy UPI ID, or use Bank Transfer details above.</li>
                  <li>Pay using any UPI App (PhonePe, GPay, Paytm) or NetBanking (IMPS/NEFT).</li>
                  <li>Copy the <strong>12-digit UTR / Reference No.</strong> from your payment receipt.</li>
                  <li>Take a screenshot of the payment receipt.</li>
                  <li>Fill the form on the right and click <strong>Submit Deposit</strong>.</li>
                </ol>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Submission Form & Recent History */}
        <div className="col-lg-7">
          {msg ? (
            <div
              className={`alert ${msg.type === 'success' ? 'alert-success' : 'alert-danger'} alert-dismissible fade show rounded-4 shadow-sm mb-3 d-flex align-items-center gap-2`}
              role="alert"
            >
              <i className={`fa-solid ${msg.type === 'success' ? 'fa-circle-check' : 'fa-triangle-exclamation'}`}></i>
              <span className="flex-grow-1 small fw-semibold">{msg.text}</span>
              <button type="button" className="btn-close" aria-label="Close" onClick={() => setMsg(null)}></button>
            </div>
          ) : null}

          <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4">
            <div className="card-header bg-white py-3 px-4 border-bottom">
              <h5 className="fw-bold mb-0 text-dark d-flex align-items-center gap-2">
                <i className="fa-solid fa-receipt text-success"></i>
                <span>Submit Deposit Details</span>
              </h5>
            </div>
            <div className="card-body p-4">
              <form onSubmit={handleSubmit}>
                <div className="alert alert-light border border-primary-subtle d-flex align-items-center justify-content-between p-2 mb-3 rounded-3 small">
                  <div className="d-flex align-items-center gap-2">
                    <span className="badge bg-primary px-2 py-1 rounded-pill">
                      <i className={selectedQr?.icon_class || 'fa-solid fa-qrcode'} style={{ marginRight: '4px' }}></i> Mode
                    </span>
                    <span className="text-muted">Selected QR:</span>
                    <strong className="text-dark">{selectedQr ? `${selectedQr.platform_name} QR` : 'Default UPI QR'}</strong>
                  </div>
                  <span className="badge bg-success-subtle text-success border border-success-subtle px-2 py-1 rounded-pill">
                    <i className="fa-solid fa-shield-halved me-1"></i> Verified
                  </span>
                </div>

                <div className="row g-3">
                  <div className="col-md-6">
                    <label htmlFor="depositAmount" className="form-label fw-bold small text-muted">
                      Amount Paid (₹) <span className="text-danger">*</span>
                    </label>
                    <div className="input-group">
                      <span className="input-group-text bg-light fw-bold">₹</span>
                      <input
                        type="number"
                        step="1"
                        min={minDep}
                        max={maxDep}
                        className={`form-control form-control-lg bg-light ${fieldErr.amount ? 'is-invalid' : ''}`}
                        id="depositAmount"
                        placeholder="e.g. 500"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        required
                      />
                    </div>
                    {fieldErr.amount ? <div className="text-danger small mt-1">{fieldErr.amount}</div> : null}
                    <div className="form-text small">
                      Min: ₹{minDep} | Max: ₹{maxDep}
                    </div>
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="utrNumber" className="form-label fw-bold small text-muted">
                      12-Digit UTR / Ref Number <span className="text-danger">*</span>
                    </label>
                    <div className="input-group">
                      <span className="input-group-text bg-light">
                        <i className="fa-solid fa-barcode"></i>
                      </span>
                      <input
                        type="text"
                        className={`form-control form-control-lg bg-light font-monospace ${fieldErr.utr ? 'is-invalid' : ''}`}
                        id="utrNumber"
                        placeholder="e.g. 429188219012"
                        value={utr}
                        onChange={(e) => setUtr(e.target.value)}
                        required
                      />
                    </div>
                    {fieldErr.utr ? <div className="text-danger small mt-1">{fieldErr.utr}</div> : null}
                    <div className="form-text small">Found in your UPI payment receipt.</div>
                  </div>

                  <div className="col-12">
                    <label htmlFor="screenshotInput" className="form-label fw-bold small text-muted">
                      Upload Payment Screenshot <span className="text-danger">*</span>
                    </label>
                    <input
                      type="file"
                      className={`form-control bg-light ${fieldErr.screenshot ? 'is-invalid' : ''}`}
                      id="screenshotInput"
                      accept="image/*"
                      onChange={handleFileChange}
                      required
                    />
                    {fieldErr.screenshot ? <div className="text-danger small mt-1">{fieldErr.screenshot}</div> : null}
                    <div className="form-text small">Accepted formats: JPG, PNG, WEBP (Max 4MB).</div>
                    {previewUrl ? (
                      <div className="mt-2">
                        <img src={previewUrl} alt="Screenshot Preview" className="img-thumbnail rounded-3" style={{ maxHeight: '180px' }} />
                      </div>
                    ) : null}
                  </div>

                  <PaymentPasswordBlock
                    hasPaymentPassword={Boolean(user?.has_payment_password || info?.has_payment_password)}
                    paymentPassword={paymentPassword}
                    onChange={(v) => {
                      setPaymentPassword(v);
                      setFieldErr((p) => ({ ...p, paymentPassword: '' }));
                    }}
                    errorText={fieldErr.paymentPassword}
                    inputId="depositPaymentPassword"
                  />
                </div>

                <div className="mt-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn btn-success w-100 py-3 rounded-pill fw-bold shadow-sm"
                    style={{ background: '#10b981', border: 'none', fontSize: '1rem' }}
                  >
                    <i className="fa-solid fa-paper-plane me-2"></i>
                    {loading ? 'Submitting...' : 'Submit Deposit Request'}
                  </button>
                </div>
              </form>
            </div>
          </div>

          <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
            <div className="card-header bg-white py-3 px-4 border-bottom d-flex align-items-center justify-content-between">
              <h6 className="fw-bold mb-0 text-dark">
                <i className="fa-solid fa-clock-rotate-left me-1 text-primary"></i> Recent Deposit Requests
              </h6>
              <Link to="/wallet/transactions" className="small text-decoration-none fw-bold text-primary">
                View All
              </Link>
            </div>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light small text-muted">
                  <tr>
                    <th>Date &amp; Time</th>
                    <th>Amount</th>
                    <th>UTR Number</th>
                    <th>QR Platform</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {(info?.recent_deposits || []).length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-4 text-muted small">
                        No recent deposits found.
                      </td>
                    </tr>
                  ) : (
                    info.recent_deposits.map((dep) => (
                      <tr key={dep._id}>
                        <td className="small">{fmtIst(dep.createdAt)}</td>
                        <td className="fw-bold text-success font-monospace">+₹{fmtCurrency(dep.amount)}</td>
                        <td className="font-monospace small text-muted">{dep.utrNumber}</td>
                        <td>
                          <span className="badge bg-light text-primary border border-primary-subtle rounded-pill px-2 py-1 small">
                            <i className="fa-solid fa-qrcode me-1"></i> {dep.paymentMethod || 'UPI'}
                          </span>
                        </td>
                        <td>
                          {dep.status === 'approved' ? (
                            <span className="badge bg-success-subtle text-success border border-success-subtle px-2 py-1 rounded-pill">
                              <i className="fa-solid fa-check me-1"></i> Approved
                            </span>
                          ) : dep.status === 'rejected' ? (
                            <span
                              className="badge bg-danger-subtle text-danger border border-danger-subtle px-2 py-1 rounded-pill"
                              title={dep.adminNotes || 'Rejected by Admin'}
                            >
                              <i className="fa-solid fa-xmark me-1"></i> Rejected
                            </span>
                          ) : (
                            <span className="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle px-2 py-1 rounded-pill">
                              <i className="fa-solid fa-hourglass-half me-1"></i> Pending
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function WithdrawPage() {
  const { user, balance, setBalance } = useAuth();
  const [info, setInfo] = useState(null);
  const [amount, setAmount] = useState('');
  const [upiId, setUpiId] = useState('');
  const [holder, setHolder] = useState('');
  const [accNum, setAccNum] = useState('');
  const [ifsc, setIfsc] = useState('');
  const [remarks, setRemarks] = useState('');
  const [qrFile, setQrFile] = useState(null);
  const [qrPreview, setQrPreview] = useState('');
  const [paymentPassword, setPaymentPassword] = useState('');
  const [modalImg, setModalImg] = useState(null);
  const [msg, setMsg] = useState(null);
  const [loading, setLoading] = useState(false);
  const upiInitializedRef = useRef(false);

  const loadInfo = useCallback(async () => {
    const { ok, data } = await apiFetch('/api/wallet/withdraw');
    if (ok && data.success) {
      setInfo(data);
      setBalance(data.balance);
    }
  }, [setBalance]);

  useEffect(() => {
    if (!user) return;
    loadInfo();
    if (!upiInitializedRef.current && user.phone) {
      upiInitializedRef.current = true;
      setUpiId(`${user.phone}@upi`);
    }
  }, [user, loadInfo]);

  if (!user) {
    return (
      <div className="container py-5 text-center">
        <div className="card border-0 shadow-sm rounded-4 p-4 mx-auto" style={{ maxWidth: '460px' }}>
          <p className="text-muted mb-3">Please login to manage withdrawals.</p>
          <Link to="/login" className="btn btn-primary rounded-pill px-4 fw-bold">
            Login Now
          </Link>
        </div>
      </div>
    );
  }

  const minWith = Number(info?.min_withdrawal ?? 200);
  const bal = Number(balance || 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg(null);
    const hasBank = Boolean(holder.trim() && accNum.trim() && ifsc.trim());
    if (!qrFile && !upiId.trim() && !hasBank) {
      const warn = 'Please upload your Payment QR Code or enter UPI ID / complete Bank Account details.';
      setMsg({
        type: 'error',
        text: warn,
      });
      swalToast(warn, 'error');
      return;
    }
    const hasPayPass = Boolean(user?.has_payment_password || info?.has_payment_password);
    if (!hasPayPass) {
      const warn = 'Please create your Payment Password first before submitting withdrawal.';
      setMsg({ type: 'error', text: warn });
      swalToast(warn, 'error');
      return;
    }
    if (!paymentPassword.trim()) {
      const warn = 'Please enter your Payment Password to verify this withdrawal.';
      setMsg({ type: 'error', text: warn });
      swalToast(warn, 'error');
      return;
    }
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('amount', amount);
      fd.append('upi_id', upiId.trim());
      fd.append('account_holder_name', holder.trim());
      fd.append('account_number', accNum.trim());
      fd.append('ifsc_code', ifsc.trim().toUpperCase());
      fd.append('account_details', remarks.trim());
      fd.append('payment_password', paymentPassword);
      if (qrFile) fd.append('qr_code', qrFile);

      const { ok, data } = await apiFetch('/api/wallet/withdraw', { method: 'POST', body: fd });
      const resMsg = data?.message || (ok ? 'Withdrawal submitted!' : 'Withdrawal request failed.');
      setMsg({ type: ok && data.success ? 'success' : 'error', text: resMsg });
      if (ok && data.success) {
        swalAlert({ title: 'Withdrawal Requested', text: resMsg, icon: 'success' });
        setBalance(data.new_balance);
        setAmount('');
        setRemarks('');
        setQrFile(null);
        setQrPreview('');
        setPaymentPassword('');
        loadInfo();
      } else {
        swalToast(resMsg, 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-4">
      {msg ? (
        <div
          className={`alert ${msg.type === 'success' ? 'alert-success' : 'alert-danger'} alert-dismissible fade show rounded-4 shadow-sm border-0 d-flex align-items-center gap-3 p-3 mb-4`}
          role="alert"
        >
          <i className={`fa-solid ${msg.type === 'success' ? 'fa-circle-check text-success' : 'fa-triangle-exclamation text-danger'} fs-4`}></i>
          <div className="flex-grow-1 fw-semibold small">{msg.text}</div>
          <button type="button" className="btn-close" aria-label="Close" onClick={() => setMsg(null)}></button>
        </div>
      ) : null}

      <div className="row g-4">
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4">
            <div className="p-4 text-white" style={{ background: 'linear-gradient(135deg, #09192f 0%, #173256 100%)' }}>
              <div className="d-flex align-items-center justify-content-between mb-3">
                <span className="badge bg-warning text-dark px-3 py-1 rounded-pill fw-bold">
                  <i className="fa-solid fa-wallet me-1"></i> My Wallet
                </span>
                <Link to="/wallet/deposit" className="btn btn-sm btn-outline-light rounded-pill px-3">
                  <i className="fa-solid fa-plus-circle me-1"></i> Deposit Instead
                </Link>
              </div>
              <div className="text-white-50 small text-uppercase fw-bold">Available For Withdrawal</div>
              <div className="display-5 fw-bold text-success font-monospace my-1">₹{fmtCurrency(bal)}</div>
              <div className="small text-white-50">Winnings from won bets are automatically added here.</div>
            </div>

            <div className="card-body p-4">
              <div className="row g-2 text-center small mb-3">
                <div className="col-6">
                  <div className="p-3 border rounded-3 bg-light">
                    <div className="text-muted" style={{ fontSize: '0.72rem', fontWeight: 700 }}>MIN WITHDRAWAL</div>
                    <div className="fw-bold text-primary fs-6 mt-1">₹{fmtCurrency(minWith)}</div>
                  </div>
                </div>
                <div className="col-6">
                  <div className="p-3 border rounded-3 bg-light">
                    <div className="text-muted" style={{ fontSize: '0.72rem', fontWeight: 700 }}>PAYOUT SPEED</div>
                    <div className="fw-bold text-success fs-6 mt-1">
                      <i className="fa-solid fa-bolt me-1"></i> Fast UPI
                    </div>
                  </div>
                </div>
              </div>

              <div className="alert alert-info border-0 rounded-3 p-3 small mb-0">
                <div className="fw-bold mb-2 text-dark">
                  <i className="fa-solid fa-circle-info me-1 text-info"></i> How to Withdraw:
                </div>
                <ol className="ps-3 mb-0 text-secondary" style={{ lineHeight: 1.6 }}>
                  <li>Enter the amount you wish to withdraw (Min ₹{minWith}).</li>
                  <li>Open your UPI App (<strong>PhonePe, Google Pay, Paytm</strong>), go to <em>My QR / Receive Money</em> and take a screenshot.</li>
                  <li>Upload your <strong>Payment QR Code</strong> in the form (or enter Bank/UPI details).</li>
                  <li>Click <strong>Submit Withdrawal Request</strong>.</li>
                  <li>Admin will scan your QR code, send funds directly to your account, and attach the receipt proof.</li>
                </ol>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4">
            <div className="card-header bg-white py-3 px-4 border-bottom d-flex align-items-center justify-content-between">
              <h5 className="fw-bold mb-0 text-dark d-flex align-items-center gap-2">
                <i className="fa-solid fa-money-bill-wave text-warning"></i>
                <span>Want to withdraw rupees into account</span>
              </h5>
              <span className="badge bg-light text-muted border">Instant Request</span>
            </div>
            <div className="card-body p-4">
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label fw-bold small text-muted">Quick Amount Selection:</label>
                  <div className="d-flex flex-wrap gap-2">
                    {[200, 500, 1000, 2000, 5000].map((v) => (
                      <button
                        key={v}
                        type="button"
                        className="btn btn-outline-secondary btn-sm rounded-pill px-3"
                        onClick={() => setAmount(String(v))}
                      >
                        ₹{v.toLocaleString('en-IN')}
                      </button>
                    ))}
                    {bal >= minWith ? (
                      <button
                        type="button"
                        className="btn btn-outline-success btn-sm rounded-pill px-3 fw-bold"
                        onClick={() => setAmount(String(Math.floor(bal)))}
                      >
                        <i className="fa-solid fa-coins me-1"></i> All Balance (₹{fmtCurrency(bal)})
                      </button>
                    ) : null}
                  </div>
                </div>

                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label fw-bold small text-muted">
                      Withdrawal Amount (₹) <span className="text-danger">*</span>
                    </label>
                    <div className="input-group">
                      <span className="input-group-text bg-light fw-bold text-muted">₹</span>
                      <input
                        type="number"
                        step="1"
                        min={minWith}
                        max={bal}
                        className="form-control form-control-lg bg-light"
                        placeholder="e.g. 500"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        required
                      />
                    </div>
                    <div className="form-text small">
                      Min: ₹{fmtCurrency(minWith)} | Max: ₹{fmtCurrency(bal)}
                    </div>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label fw-bold small text-muted">
                      Your UPI ID / Mobile Number <span className="text-muted">(Optional)</span>
                    </label>
                    <div className="input-group">
                      <span className="input-group-text bg-light">
                        <i className="fa-solid fa-at text-muted"></i>
                      </span>
                      <input
                        type="text"
                        className="form-control form-control-lg bg-light font-monospace"
                        placeholder="e.g. 9876543210@paytm"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                      />
                    </div>
                    <div className="form-text small">Helps admin verify your account name.</div>
                  </div>

                  <div className="col-12">
                    <label className="form-label fw-bold small text-muted">
                      Upload Your Payment QR Code <span className="text-danger">*</span>
                    </label>
                    <div className="p-3 rounded-3 bg-light text-center" style={{ border: '2px dashed #cbd5e1' }}>
                      <input
                        type="file"
                        className="form-control"
                        accept="image/*"
                        onChange={(e) => {
                          const f = e.target.files?.[0] || null;
                          setQrFile(f);
                          setQrPreview(f ? URL.createObjectURL(f) : '');
                        }}
                      />
                      <div className="form-text small mt-2">
                        <i className="fa-solid fa-qrcode me-1 text-primary"></i> Upload screenshot of your PhonePe, GPay, or Paytm QR (PNG, JPG, WEBP - Max 4MB).
                      </div>
                      {qrPreview ? (
                        <div className="mt-3">
                          <div className="small fw-bold text-success mb-1">Uploaded QR Preview:</div>
                          <img src={qrPreview} alt="QR Preview" className="img-thumbnail rounded-3 shadow-sm" style={{ maxHeight: '220px' }} />
                        </div>
                      ) : null}
                    </div>
                  </div>

                  <div className="col-12">
                    <div className="border rounded-3 p-3 bg-light bg-opacity-75">
                      <div className="d-flex align-items-center mb-2">
                        <i className="fa-solid fa-building-columns text-primary me-2"></i>
                        <span className="fw-bold small text-dark">
                          Bank Account Details <span className="text-muted fw-normal">(Optional)</span>
                        </span>
                      </div>
                      <div className="row g-2">
                        <div className="col-md-4">
                          <label className="form-label small text-muted mb-1">Account Holder Name</label>
                          <div className="input-group input-group-sm">
                            <span className="input-group-text bg-white">
                              <i className="fa-solid fa-user text-muted"></i>
                            </span>
                            <input
                              type="text"
                              className="form-control bg-white"
                              placeholder="e.g. Rahul Sharma"
                              value={holder}
                              onChange={(e) => setHolder(e.target.value)}
                            />
                          </div>
                        </div>
                        <div className="col-md-4">
                          <label className="form-label small text-muted mb-1">Account Number</label>
                          <div className="input-group input-group-sm">
                            <span className="input-group-text bg-white">
                              <i className="fa-solid fa-hashtag text-muted"></i>
                            </span>
                            <input
                              type="text"
                              className="form-control bg-white font-monospace"
                              placeholder="e.g. 123456789012"
                              value={accNum}
                              onChange={(e) => setAccNum(e.target.value)}
                            />
                          </div>
                        </div>
                        <div className="col-md-4">
                          <label className="form-label small text-muted mb-1">IFSC Code</label>
                          <div className="input-group input-group-sm">
                            <span className="input-group-text bg-white">
                              <i className="fa-solid fa-code text-muted"></i>
                            </span>
                            <input
                              type="text"
                              className="form-control bg-white font-monospace text-uppercase"
                              placeholder="e.g. SBIN0001234"
                              value={ifsc}
                              onChange={(e) => setIfsc(e.target.value.toUpperCase())}
                            />
                          </div>
                        </div>
                      </div>
                      <div className="form-text small mt-2 text-muted">
                        बैंक डिटेल्स भरने के बाद भी अपनी UPI QR इमेज ऊपर जरूर अपलोड करें (Please also upload your UPI QR image above if paying via UPI).
                      </div>
                    </div>
                  </div>

                  <div className="col-12">
                    <label className="form-label fw-bold small text-muted">
                      Additional Remarks / Instructions <span className="text-muted">(Optional)</span>
                    </label>
                    <input type="text" className="form-control bg-light" placeholder="Bank name or transfer note" value={remarks} onChange={(e) => setRemarks(e.target.value)} />
                  </div>

                  <PaymentPasswordBlock
                    hasPaymentPassword={Boolean(user?.has_payment_password || info?.has_payment_password)}
                    paymentPassword={paymentPassword}
                    onChange={setPaymentPassword}
                    inputId="withdrawPaymentPassword"
                  />
                </div>

                <div className="mt-4">
                  {bal < minWith ? (
                    <button type="button" className="btn btn-secondary w-100 py-3 rounded-pill fw-bold" disabled>
                      <i className="fa-solid fa-lock me-2"></i> Insufficient Balance (Min ₹{fmtCurrency(minWith)})
                    </button>
                  ) : (
                    <button type="submit" disabled={loading} className="btn btn-warning text-dark w-100 py-3 rounded-pill fw-bold shadow-sm" style={{ fontSize: '1.05rem' }}>
                      <i className="fa-solid fa-arrow-up-from-bracket me-2"></i>
                      {loading ? 'Submitting...' : 'Submit Withdrawal Request'}
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>

          <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
            <div className="card-header bg-white py-3 px-4 border-bottom d-flex align-items-center justify-content-between">
              <h6 className="fw-bold mb-0 text-dark">
                <i className="fa-solid fa-clock-rotate-left me-1 text-warning"></i> Recent Withdrawal Requests
              </h6>
              <Link to="/wallet/transactions" className="small text-decoration-none fw-bold text-primary">
                View Passbook
              </Link>
            </div>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light small text-muted">
                  <tr>
                    <th>Date &amp; Time</th>
                    <th>Amount</th>
                    <th>My QR</th>
                    <th>Status</th>
                    <th>Admin Proof</th>
                  </tr>
                </thead>
                <tbody>
                  {(info?.recent_withdrawals || []).length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-4 text-muted small">
                        No recent withdrawals requested yet.
                      </td>
                    </tr>
                  ) : (
                    info.recent_withdrawals.map((w) => (
                      <tr key={w._id}>
                        <td className="small">{fmtIst(w.createdAt)}</td>
                        <td className="fw-bold text-danger font-monospace">-₹{fmtCurrency(w.amount)}</td>
                        <td>
                          {w.userQrPath ? (
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-secondary rounded-pill px-2 py-0"
                              style={{ fontSize: '0.75rem' }}
                              onClick={() => setModalImg({ url: uploadUrl(w.userQrPath), title: 'My Uploaded QR Code' })}
                            >
                              <i className="fa-solid fa-qrcode me-1"></i> View QR
                            </button>
                          ) : (
                            <span className="text-muted small">Bank / UPI</span>
                          )}
                        </td>
                        <td>
                          {w.status === 'approved' ? (
                            <span className="badge bg-success-subtle text-success border border-success-subtle px-2 py-1 rounded-pill">
                              <i className="fa-solid fa-check me-1"></i> Paid &amp; Approved
                            </span>
                          ) : w.status === 'rejected' ? (
                            <span
                              className="badge bg-danger-subtle text-danger border border-danger-subtle px-2 py-1 rounded-pill"
                              title={w.adminNotes || 'Rejected & Refunded'}
                            >
                              <i className="fa-solid fa-xmark me-1"></i> Rejected (Refunded)
                            </span>
                          ) : (
                            <span className="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle px-2 py-1 rounded-pill">
                              <i className="fa-solid fa-hourglass-half me-1"></i> Awaiting Admin
                            </span>
                          )}
                        </td>
                        <td>
                          {w.status === 'approved' ? (
                            <span className="text-success small fw-bold">
                              <i className="fa-solid fa-check-double me-1"></i>
                              Completed{w.utrNumber ? ` (UTR: ${w.utrNumber})` : ''}
                            </span>
                          ) : w.status === 'rejected' && w.adminNotes ? (
                            <span className="text-danger small" title={w.adminNotes}>
                              See note: {w.adminNotes}
                            </span>
                          ) : (
                            <span className="text-muted small">Pending...</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {modalImg ? (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.65)' }} tabIndex="-1" onClick={() => setModalImg(null)}>
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content border-0 rounded-4 shadow">
              <div className="modal-header border-0 pb-0">
                <h6 className="modal-title fw-bold">{modalImg.title}</h6>
                <button type="button" className="btn-close" onClick={() => setModalImg(null)}></button>
              </div>
              <div className="modal-body text-center p-4">
                <img src={modalImg.url} alt={modalImg.title} className="img-fluid rounded-3 shadow-sm mb-3" style={{ maxHeight: '70vh' }} />
                <div>
                  <a href={modalImg.url} target="_blank" rel="noopener noreferrer" className="btn btn-outline-primary btn-sm rounded-pill px-3">
                    <i className="fa-solid fa-arrow-up-right-from-square me-1"></i> Open Original
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

const TXN_TYPE_BADGE = {
  deposit: { label: 'Deposit', icon: 'fa-arrow-down', cls: 'bg-success-subtle text-success border-success-subtle' },
  withdrawal: { label: 'Withdrawal', icon: 'fa-arrow-up', cls: 'bg-info-subtle text-info-emphasis border-info-subtle' },
  bet_placed: { label: 'Bet Placed', icon: 'fa-ticket', cls: 'bg-secondary-subtle text-secondary border-secondary-subtle' },
  bet_won: { label: 'Won Payout', icon: 'fa-trophy', cls: 'bg-warning-subtle text-warning-emphasis border-warning-subtle' },
  bet_refund: { label: 'Bet Refund', icon: 'fa-rotate-left', cls: 'bg-primary-subtle text-primary border-primary-subtle' },
  referral_commission: { label: 'Referral Bonus', icon: 'fa-gift', cls: 'bg-warning-subtle text-dark border-warning-subtle' },
  admin_adjustment: { label: 'Adjustment', icon: 'fa-sliders', cls: 'bg-light text-dark border' },
};

export function TransactionsPage() {
  const { user, balance, setBalance } = useAuth();
  const [flow, setFlow] = useState('all');
  const [type, setType] = useState('all');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ total_credits: 0, total_debits: 0, transactions: [], pagination: null });
  const [proofModal, setProofModal] = useState(null);

  useEffect(() => {
    if (!user) return;
    apiFetch(`/api/wallet/transactions?flow=${flow}&type=${type}&page=${page}`).then(({ ok, data: res }) => {
      if (ok && res.success) {
        setData(res);
        setBalance(res.balance);
      }
    });
  }, [flow, type, page, user, setBalance]);

  if (!user) {
    return (
      <div className="container py-5 text-center">
        <div className="card border-0 shadow-sm rounded-4 p-4 mx-auto" style={{ maxWidth: '460px' }}>
          <p className="text-muted mb-3">Please login to view your passbook.</p>
          <Link to="/login" className="btn btn-primary rounded-pill px-4 fw-bold">
            Login Now
          </Link>
        </div>
      </div>
    );
  }

  const netFlow = Number(data.total_credits || 0) - Number(data.total_debits || 0);
  const pg = data.pagination;
  const startIdx = pg ? (pg.total === 0 ? 0 : (pg.page - 1) * pg.per_page + 1) : 1;
  const endIdx = pg ? Math.min(pg.total, pg.page * pg.per_page) : data.transactions.length;

  return (
    <div className="container-xl py-4">
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-4">
        <div>
          <h3 className="fw-bold mb-1 text-dark d-flex align-items-center gap-2">
            <span
              className="rounded-circle d-inline-flex align-items-center justify-content-center bg-primary bg-opacity-10 text-primary"
              style={{ width: '44px', height: '44px', fontSize: '1.25rem' }}
            >
              <i className="fa-solid fa-clock-rotate-left"></i>
            </span>
            <span>Debit &amp; Credit Passbook</span>
          </h3>
          <p className="text-muted small mb-0">
            Detailed transparent ledger of your credits (deposits, winnings) and debits (bets placed, withdrawals).
          </p>
        </div>
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <Link to="/my-bets" className="btn btn-outline-primary rounded-pill px-3 py-2 btn-sm fw-bold">
            <i className="fa-solid fa-receipt me-1"></i> My Bets History
          </Link>
          <Link to="/wallet/withdraw" className="btn-withdraw-nav">
            <i className="fa-solid fa-arrow-up-from-bracket"></i> Withdraw
          </Link>
          <Link to="/wallet/deposit" className="btn-deposit-nav">
            <i className="fa-solid fa-plus-circle"></i> Deposit
          </Link>
        </div>
      </div>

      {/* 4 Summary Cards */}
      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm rounded-4 h-100 p-3" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', color: '#fff' }}>
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <div className="text-light opacity-75 small fw-bold text-uppercase" style={{ fontSize: '0.75rem' }}>Current Balance</div>
                <div className="fs-4 fw-bold text-warning mt-1 font-monospace">₹{fmtCurrency(balance)}</div>
                <div className="small text-white-50 mt-1" style={{ fontSize: '0.78rem' }}>Available in wallet</div>
              </div>
              <div className="rounded-circle d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px', background: 'rgba(245, 158, 11, 0.2)', color: '#f59e0b', fontSize: '1.3rem' }}>
                <i className="fa-solid fa-wallet"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white" style={{ borderLeft: '4px solid #10b981' }}>
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <div className="text-muted small fw-bold text-uppercase" style={{ fontSize: '0.75rem' }}>Total Credits (+)</div>
                <div className="fs-4 fw-bold text-success mt-1 font-monospace">+₹{fmtCurrency(data.total_credits)}</div>
                <div className="small text-muted mt-1" style={{ fontSize: '0.78rem' }}>Deposits &amp; Win Payouts</div>
              </div>
              <div className="rounded-circle d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px', background: 'rgba(16, 185, 129, 0.12)', color: '#10b981', fontSize: '1.3rem' }}>
                <i className="fa-solid fa-arrow-down"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white" style={{ borderLeft: '4px solid #ef4444' }}>
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <div className="text-muted small fw-bold text-uppercase" style={{ fontSize: '0.75rem' }}>Total Debits (-)</div>
                <div className="fs-4 fw-bold text-danger mt-1 font-monospace">-₹{fmtCurrency(data.total_debits)}</div>
                <div className="small text-muted mt-1" style={{ fontSize: '0.78rem' }}>Bets Placed &amp; Withdrawals</div>
              </div>
              <div className="rounded-circle d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px', background: 'rgba(239, 68, 68, 0.12)', color: '#ef4444', fontSize: '1.3rem' }}>
                <i className="fa-solid fa-arrow-up"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white" style={{ borderLeft: '4px solid #3b82f6' }}>
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <div className="text-muted small fw-bold text-uppercase" style={{ fontSize: '0.75rem' }}>Net Ledger Flow</div>
                <div className={`fs-4 fw-bold mt-1 font-monospace ${netFlow >= 0 ? 'text-success' : 'text-danger'}`}>
                  {netFlow >= 0 ? '+' : ''}₹{fmtCurrency(netFlow)}
                </div>
                <div className="small text-muted mt-1" style={{ fontSize: '0.78rem' }}>Credits vs Debits overall</div>
              </div>
              <div className="rounded-circle d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px', background: 'rgba(59, 130, 246, 0.12)', color: '#3b82f6', fontSize: '1.3rem' }}>
                <i className="fa-solid fa-scale-balanced"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
        <div className="d-flex gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => {
              setFlow('all');
              setType('all');
              setPage(1);
            }}
            className={`btn btn-sm rounded-pill fw-bold ${flow === 'all' && type === 'all' ? 'btn-dark' : 'btn-outline-secondary'}`}
          >
            All Transactions
          </button>
          <button
            type="button"
            onClick={() => {
              setFlow('credit');
              setType('all');
              setPage(1);
            }}
            className={`btn btn-sm rounded-pill fw-bold ${flow === 'credit' ? 'btn-success text-white' : 'btn-outline-success'}`}
          >
            <i className="fa-solid fa-arrow-down me-1"></i> Credits (+ Winnings &amp; Deposits)
          </button>
          <button
            type="button"
            onClick={() => {
              setFlow('debit');
              setType('all');
              setPage(1);
            }}
            className={`btn btn-sm rounded-pill fw-bold ${flow === 'debit' ? 'btn-danger text-white' : 'btn-outline-danger'}`}
          >
            <i className="fa-solid fa-arrow-up me-1"></i> Debits (- Bets &amp; Withdrawals)
          </button>
          {[
            { t: 'deposit', label: 'Deposits', activeCls: 'btn-primary text-white', idleCls: 'btn-outline-primary' },
            { t: 'withdrawal', label: 'Withdrawals', activeCls: 'btn-info text-dark', idleCls: 'btn-outline-info text-dark' },
            { t: 'bet_placed', label: 'Bets Placed', activeCls: 'btn-secondary text-white', idleCls: 'btn-outline-secondary' },
            { t: 'bet_won', label: 'Won Payouts', activeCls: 'btn-warning text-dark', idleCls: 'btn-outline-warning text-dark' },
          ].map((b) => (
            <button
              key={b.t}
              type="button"
              onClick={() => {
                setFlow('all');
                setType(b.t);
                setPage(1);
              }}
              className={`btn btn-sm rounded-pill fw-bold ${type === b.t ? b.activeCls : b.idleCls}`}
            >
              {b.label}
            </button>
          ))}
        </div>

        <div className="text-muted small">
          Showing <strong>{pg ? `${startIdx}–${endIdx} of ${pg.total}` : data.transactions.length}</strong> entries
        </div>
      </div>

      <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4 bg-white">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light small text-muted">
              <tr>
                <th className="ps-3">Txn ID</th>
                <th>Date &amp; Time</th>
                <th>Flow</th>
                <th>Transaction Type</th>
                <th>Amount</th>
                <th>Balance After</th>
                <th>Status</th>
                <th>Proof / Media</th>
                <th className="pe-3">Description / Game Notes</th>
              </tr>
            </thead>
            <tbody>
              {data.transactions.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-5 text-muted">
                    <i className="fa-solid fa-receipt fs-1 d-block mb-2 text-secondary opacity-50"></i>
                    No transactions found in this section.
                  </td>
                </tr>
              ) : (
                data.transactions.map((txn) => {
                  const isCredit =
                    ['deposit', 'bet_won', 'bet_refund', 'referral_commission'].includes(txn.type) ||
                    (txn.type === 'admin_adjustment' && txn.balanceAfter >= txn.balanceBefore);
                  const meta = TXN_TYPE_BADGE[txn.type] || { label: txn.type, icon: 'fa-circle-dot', cls: 'bg-light text-dark border' };
                  return (
                    <tr key={txn._id}>
                      <td className="ps-3 font-monospace small text-muted">#{String(txn._id).slice(-6)}</td>
                      <td className="small">{fmtIst(txn.createdAt)}</td>
                      <td>
                        {isCredit ? (
                          <span className="badge bg-success text-white px-2 py-1 rounded-pill fw-bold" style={{ fontSize: '0.72rem' }}>
                            <i className="fa-solid fa-arrow-down me-1"></i> CREDIT (+)
                          </span>
                        ) : (
                          <span className="badge bg-danger text-white px-2 py-1 rounded-pill fw-bold" style={{ fontSize: '0.72rem' }}>
                            <i className="fa-solid fa-arrow-up me-1"></i> DEBIT (-)
                          </span>
                        )}
                      </td>
                      <td>
                        <span className={`badge border px-2 py-1 rounded-pill ${meta.cls}`}>
                          <i className={`fa-solid ${meta.icon} me-1`}></i> {meta.label}
                        </span>
                      </td>
                      <td className={`font-monospace fw-bold ${isCredit ? 'text-success fs-6' : 'text-danger'}`}>
                        {isCredit ? '+' : '-'}₹{fmtCurrency(txn.amount)}
                      </td>
                      <td className="font-monospace fw-bold text-dark">₹{fmtCurrency(txn.balanceAfter)}</td>
                      <td>
                        {txn.status === 'rejected' ? (
                          <span className="badge bg-danger-subtle text-danger px-2 py-1 rounded-pill small fw-bold" title={txn.adminNotes || 'Rejected'}>
                            <i className="fa-solid fa-xmark me-1"></i> Rejected
                          </span>
                        ) : txn.status === 'pending' ? (
                          <span className="badge bg-warning-subtle text-warning-emphasis px-2 py-1 rounded-pill small fw-bold">
                            <i className="fa-solid fa-hourglass-half me-1"></i> Pending
                          </span>
                        ) : (
                          <span className="badge bg-success-subtle text-success px-2 py-1 rounded-pill small fw-bold">
                            <i className="fa-solid fa-check me-1"></i> Success
                          </span>
                        )}
                      </td>
                      <td>
                        <div className="d-flex gap-1">
                          {txn.userQrPath ? (
                            <button
                              type="button"
                              className="btn btn-outline-secondary btn-sm rounded-pill px-2 py-0"
                              style={{ fontSize: '0.72rem' }}
                              onClick={() => setProofModal({ url: uploadUrl(txn.userQrPath), title: 'My Uploaded QR' })}
                            >
                              My QR
                            </button>
                          ) : null}
                          {txn.screenshotPath ? (
                            <button
                              type="button"
                              className="btn btn-outline-info btn-sm rounded-pill px-2 py-0"
                              style={{ fontSize: '0.72rem' }}
                              onClick={() => setProofModal({ url: uploadUrl(txn.screenshotPath), title: 'Deposit Slip' })}
                            >
                              Slip
                            </button>
                          ) : !txn.userQrPath ? (
                            <span className="text-muted small">-</span>
                          ) : null}
                        </div>
                      </td>
                      <td className="pe-3 small text-muted">{txn.adminNotes || txn.notes || txn.utrNumber || '-'}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {pg && pg.last_page > 1 ? (
          <div className="p-3 bg-white border-top d-flex justify-content-between align-items-center flex-wrap gap-2">
            <span className="small text-muted">
              Page {pg.page} of {pg.last_page}
            </span>
            <div className="btn-group btn-group-sm">
              <button type="button" className="btn btn-outline-secondary" disabled={pg.page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
                Prev
              </button>
              <button type="button" className="btn btn-primary disabled">
                {pg.page}
              </button>
              <button
                type="button"
                className="btn btn-outline-secondary"
                disabled={pg.page >= pg.last_page}
                onClick={() => setPage((p) => Math.min(pg.last_page, p + 1))}
              >
                Next
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {proofModal ? (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.65)' }} tabIndex="-1" onClick={() => setProofModal(null)}>
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content border-0 rounded-4 shadow">
              <div className="modal-header border-0 pb-0">
                <h6 className="modal-title fw-bold">{proofModal.title}</h6>
                <button type="button" className="btn-close" onClick={() => setProofModal(null)}></button>
              </div>
              <div className="modal-body text-center p-4">
                <img src={proofModal.url} alt={proofModal.title} className="img-fluid rounded-3 shadow-sm mb-3" style={{ maxHeight: '70vh' }} />
                <div>
                  <a href={proofModal.url} target="_blank" rel="noopener noreferrer" className="btn btn-outline-primary btn-sm rounded-pill px-3">
                    <i className="fa-solid fa-arrow-up-right-from-square me-1"></i> Open Full Image
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
