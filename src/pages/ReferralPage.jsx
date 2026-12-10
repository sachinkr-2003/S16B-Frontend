import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { REFERRAL_CSS } from '../styles/referralCss';
import { apiFetch } from '../utils/api';
import { swalAlert, swalToast } from '../utils/swal';

function copyTextWithFallback(val, onDone) {
  if (!val) return;
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(val).then(onDone).catch(() => {
      try {
        const ta = document.createElement('textarea');
        ta.value = val;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        onDone();
      } catch {
        swalAlert({ title: 'Copy Manually', text: val, icon: 'info' });
      }
    });
  } else {
    swalAlert({ title: 'Copy Manually', text: val, icon: 'info' });
  }
}

export default function ReferralPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (!user) return;
    apiFetch(`/api/referral?page=${page}`).then(({ ok, data: res }) => {
      if (ok && res.success) setData(res);
    });
  }, [user, page]);

  if (!user) {
    return (
      <div className="container py-5 text-center">
        <div className="card border-0 shadow-sm rounded-4 p-4 mx-auto" style={{ maxWidth: '460px' }}>
          <p className="text-muted mb-3">Please login to view your referral program dashboard.</p>
          <Link to="/login" className="btn btn-primary rounded-pill px-4 fw-bold">
            Login Now
          </Link>
        </div>
      </div>
    );
  }

  const refCode = data?.referral_code || user.referral_code || '';
  const refLink = `${window.location.origin}/register?ref=${refCode}`;
  const commissionPercent = data?.commission_percent ?? 1;
  const totalReferrals = data?.total_referrals ?? 0;
  const depositedReferrals = data?.deposited_referrals ?? 0;
  const totalCommissionEarned = data?.total_commission_earned ?? 0;
  const referrals = data?.referrals || [];
  const pg = data?.pagination;

  const copyCode = () => {
    copyTextWithFallback(refCode, () => {
      setCopiedCode(true);
      swalToast('Referral code copied!', 'success');
      setTimeout(() => setCopiedCode(false), 2200);
    });
  };

  const copyLink = () => {
    copyTextWithFallback(refLink, () => {
      setCopiedLink(true);
      swalToast('Referral invite link copied!', 'success');
      setTimeout(() => setCopiedLink(false), 2200);
    });
  };

  return (
    <div className="container-xl py-4">
      <style>{REFERRAL_CSS}</style>

      {/* Hero Referral Invite Banner */}
      <div className="referral-hero-card p-4 p-md-5 mb-4 text-white">
        <div className="row align-items-center g-4">
          <div className="col-lg-7">
            <div
              className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill mb-3"
              style={{ background: 'rgba(245, 158, 11, 0.15)', border: '1px solid rgba(245, 158, 11, 0.4)' }}
            >
              <i className="fa-solid fa-gift text-warning"></i>
              <span className="text-warning fw-bold small text-uppercase tracking-wider">Official Partner Program</span>
            </div>
            <h1 className="h2 fw-bolder mb-2 text-white">
              Invite Friends &amp; Earn <span className="text-warning">{commissionPercent}% First Deposit Bonus</span>
            </h1>
            <p className="text-white mb-4" style={{ maxWidth: '620px', fontSize: '0.95rem', lineHeight: 1.6 }}>
              Share your unique referral link with your friends. Whenever a friend registers and completes their <strong>first deposit</strong>, you automatically get <strong>{commissionPercent}% real cash bonus</strong> credited directly to your playable balance!
            </p>

            <div className="d-flex flex-wrap align-items-center gap-3">
              <div className="referral-code-box">
                <div>
                  <div className="text-white small text-uppercase fw-bold" style={{ fontSize: '0.7rem' }}>
                    Your Referral Code
                  </div>
                  <div className="referral-code-text">{refCode}</div>
                </div>
                <button
                  type="button"
                  className={`btn-copy-code ${copiedCode ? 'btn btn-success text-white' : ''}`}
                  onClick={copyCode}
                  title="Copy Referral Code"
                >
                  <i className={`fa-solid ${copiedCode ? 'fa-check' : 'fa-copy'} me-1`}></i>
                  <span>{copiedCode ? 'Copied!' : 'Copy Code'}</span>
                </button>
              </div>
            </div>

            <div className="mt-4 pt-2">
              <label className="text-white small fw-bold mb-1 d-block text-uppercase" style={{ fontSize: '0.72rem' }}>
                Shareable Invitation Link
              </label>
              <div className="input-group" style={{ maxWidth: '580px' }}>
                <input
                  type="text"
                  className="form-control font-monospace border-0 bg-dark text-warning px-3 py-2"
                  value={refLink}
                  readOnly
                  style={{ fontSize: '0.85rem', borderRadius: '10px 0 0 10px' }}
                />
                <button
                  className={`btn px-3 fw-bold ${copiedLink ? 'btn-success text-white' : 'btn-warning'}`}
                  type="button"
                  onClick={copyLink}
                  style={{ borderRadius: '0 10px 10px 0' }}
                >
                  <i className={`fa-solid ${copiedLink ? 'fa-check' : 'fa-copy'} me-1`}></i>
                  <span>{copiedLink ? 'Copied!' : 'Copy Link'}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="col-lg-5 text-center d-none d-lg-block">
            <div className="p-4 rounded-4" style={{ background: 'rgba(15, 23, 42, 0.45)', border: '1px solid rgba(245, 158, 11, 0.2)' }}>
              <div className="display-3 text-warning mb-2">
                <i className="fa-solid fa-hand-holding-dollar"></i>
              </div>
              <h5 className="fw-bold text-white mb-1">Instant Cash Rewards</h5>
              <p className="text-white small mb-3">No limits on how many friends you can invite. Unlimited earning potential!</p>
              <div className="d-flex justify-content-center gap-3">
                <div className="badge bg-success text-white px-3 py-2 rounded-pill">
                  <i className="fa-solid fa-bolt me-1"></i> Instant Credit
                </div>
                <div className="badge bg-warning text-white px-3 py-2 rounded-pill">
                  <i className="fa-solid fa-shield-halved me-1"></i> 100% Guaranteed
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Stats Summary Cards */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <div className="stat-card-referral">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-white small fw-bold text-uppercase">Total Referrals</span>
              <div className="stat-icon-wrapper bg-primary bg-opacity-10 text-primary">
                <i className="fa-solid fa-users"></i>
              </div>
            </div>
            <div className="h3 fw-bolder text-white mb-0 font-monospace">{totalReferrals.toLocaleString('en-IN')}</div>
            <div className="text-white small mt-1">Friends joined</div>
          </div>
        </div>

        <div className="col-6 col-md-3">
          <div className="stat-card-referral">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-white small fw-bold text-uppercase">Funded Friends</span>
              <div className="stat-icon-wrapper bg-success bg-opacity-10 text-success">
                <i className="fa-solid fa-wallet"></i>
              </div>
            </div>
            <div className="h3 fw-bolder text-success mb-0 font-monospace">{depositedReferrals.toLocaleString('en-IN')}</div>
            <div className="text-white small mt-1">Completed 1st deposit</div>
          </div>
        </div>

        <div className="col-6 col-md-3">
          <div className="stat-card-referral">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-white small fw-bold text-uppercase">Total Earned</span>
              <div className="stat-icon-wrapper bg-warning bg-opacity-10 text-warning">
                <i className="fa-solid fa-indian-rupee-sign"></i>
              </div>
            </div>
            <div className="h3 fw-bolder text-warning mb-0 font-monospace">₹{Number(totalCommissionEarned).toFixed(2)}</div>
            <div className="text-white small mt-1">Cash credited to balance</div>
          </div>
        </div>

        <div className="col-6 col-md-3">
          <div className="stat-card-referral">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-white small fw-bold text-uppercase">Bonus Rate</span>
              <div className="stat-icon-wrapper bg-info bg-opacity-10 text-info">
                <i className="fa-solid fa-percent"></i>
              </div>
            </div>
            <div className="h3 fw-bolder text-info mb-0 font-monospace">{commissionPercent}%</div>
            <div className="text-white small mt-1">Per friend&apos;s 1st deposit</div>
          </div>
        </div>
      </div>

      {/* How It Works 3-Step Banner */}
      <div className="card border-0 rounded-4 mb-4" style={{ background: '#09172c', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
        <div className="card-body p-4">
          <h5 className="fw-bold text-white mb-3 d-flex align-items-center gap-2">
            <i className="fa-solid fa-circle-question text-warning"></i>
            <span>How Referral Bonus Works</span>
          </h5>
          <div className="row g-3">
            <div className="col-md-4">
              <div className="how-it-works-step">
                <div className="step-number-pill">1</div>
                <h6 className="fw-bold text-white mb-1">Share Your Code or Link</h6>
                <p className="text-white small mb-0">Send your unique code or referral link directly to your friends.</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="how-it-works-step">
                <div className="step-number-pill">2</div>
                <h6 className="fw-bold text-white mb-1">Friend Registers &amp; Deposits</h6>
                <p className="text-white small mb-0">Your friend creates an account with your code and makes their first successful deposit.</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="how-it-works-step">
                <div className="step-number-pill">3</div>
                <h6 className="fw-bold text-white mb-1">Receive Instant {commissionPercent}% Cash</h6>
                <p className="text-white small mb-0">
                  The moment their deposit is approved, {commissionPercent}% of the amount is automatically added to your wallet!
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Referred Users Table */}
      <div className="card border-0 rounded-4 overflow-hidden shadow-sm" style={{ background: '#09172c', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
        <div
          className="card-header border-0 py-3 px-4 d-flex align-items-center justify-content-between flex-wrap gap-2"
          style={{ background: '#0b1a30', borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}
        >
          <div>
            <h5 className="fw-bold text-white mb-0 d-flex align-items-center gap-2">
              <i className="fa-solid fa-users text-warning"></i>
              <span>Your Referred Friends List</span>
            </h5>
            <div className="text-white small">All members who registered using your referral code ({refCode})</div>
          </div>
          <div className="badge bg-warning text-white px-3 py-2 rounded-pill font-monospace fw-bold">
            {totalReferrals} Joined
          </div>
        </div>

        <div className="table-responsive">
          <table className="table referral-table mb-0 align-middle">
            <thead>
              <tr>
                <th style={{ width: '60px' }}>#</th>
                <th>Player Name</th>
                <th>Mobile Number</th>
                <th>Joined Date (IST)</th>
                <th>First Deposit Status</th>
                <th className="text-end">Bonus Earned</th>
              </tr>
            </thead>
            <tbody>
              {referrals.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-5">
                    <div className="text-white mb-3" style={{ fontSize: '2.8rem' }}>
                      <i className="fa-solid fa-user-plus text-secondary opacity-50"></i>
                    </div>
                    <h6 className="fw-bold text-white mb-1">No Friends Have Joined Yet</h6>
                    <p className="text-white small mb-3" style={{ maxWidth: '420px', margin: '0 auto' }}>
                      Share your referral link or code with your friends now. When they sign up and make their first deposit, you will earn {commissionPercent}% bonus!
                    </p>
                    <button type="button" className="btn btn-warning text-white btn-sm rounded-pill px-4 fw-bold shadow-sm" onClick={copyLink}>
                      <i className="fa-regular fa-copy me-1"></i> Copy Referral Link
                    </button>
                  </td>
                </tr>
              ) : (
                referrals.map((ref, idx) => (
                  <tr key={ref.id}>
                    <td className="font-monospace text-white">{((pg?.page || 1) - 1) * (pg?.per_page || 15) + idx + 1}</td>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <div
                          className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center fw-bold"
                          style={{ width: '32px', height: '32px', fontSize: '0.85rem' }}
                        >
                          {(ref.name || 'U').slice(0, 1).toUpperCase()}
                        </div>
                        <div className="fw-bold text-white">{ref.name}</div>
                      </div>
                    </td>
                    <td>
                      <span className="font-monospace text-white">{ref.phone}</span>
                    </td>
                    <td>
                      <span className="text-white small">
                        {ref.joined_at
                          ? new Date(ref.joined_at).toLocaleString('en-IN', {
                              timeZone: 'Asia/Kolkata',
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                              hour12: true,
                            })
                          : '--'}
                      </span>
                    </td>
                    <td>
                      {ref.deposited ? (
                        <span className="badge bg-success text-white px-2 py-1 rounded-pill">
                          <i className="fa-solid fa-circle-check me-1"></i> ₹{Number(ref.deposit_amount).toFixed(2)} Deposited
                        </span>
                      ) : (
                        <span className="badge bg-secondary bg-opacity-25 text-white px-2 py-1 rounded-pill">
                          <i className="fa-solid fa-clock me-1"></i> Deposit Pending
                        </span>
                      )}
                    </td>
                    <td className="text-end">
                      {ref.deposited ? (
                        <div>
                          <div className="fw-bolder text-success font-monospace" style={{ fontSize: '0.95rem' }}>
                            +₹{Number(ref.commission_earned).toFixed(2)}
                          </div>
                          <div className="small text-white-50">({ref.commission_percent || commissionPercent}%)</div>
                        </div>
                      ) : (
                        <span className="text-white font-monospace">₹0.00</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {pg && pg.last_page > 1 ? (
          <div className="p-3 d-flex justify-content-between align-items-center border-top border-secondary border-opacity-25">
            <span className="text-white-50 small">
              Page {pg.page} of {pg.last_page}
            </span>
            <div className="btn-group btn-group-sm">
              <button
                type="button"
                className="btn btn-outline-light"
                disabled={pg.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Prev
              </button>
              <button
                type="button"
                className="btn btn-outline-light"
                disabled={pg.page >= pg.last_page}
                onClick={() => setPage((p) => Math.min(pg.last_page, p + 1))}
              >
                Next
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
