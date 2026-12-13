import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import S16BLogo, { S16BMark } from './S16BLogo';
import { applyRouteSeo } from '../utils/seo';
import { swalConfirm, swalToast } from '../utils/swal';

const ADMIN_PORTAL_URL = import.meta.env.VITE_ADMIN_URL || 'http://localhost:5174';
const TELEGRAM_URL = 'https://t.me/S16BGamingOfficial';

const GAME_ROUTES = [
  '/aviator',
  '/wingo',
  '/mines',
  '/roulette',
  '/andar-bahar',
  '/teen-patti',
  '/dragon-tiger',
  '/vortex',
  '/horse-racing',
  '/sports/cricket',
  '/lottery',
];

const HEADER_GAMES_NAV = [
  { key: 'lottery', to: '/lottery', className: 'game-nav-lottery', icon: 'fa-dice', label: '2D Lottery', tag: '90X' },
  { key: 'wingo', to: '/wingo', className: 'game-nav-wingo', icon: 'fa-gamepad', label: 'WinGo Color', tag: '30s' },
  { key: 'andar_bahar', to: '/andar-bahar', className: 'game-nav-andar', icon: 'fa-diamond', label: 'Andar Bahar', tag: '1.95X' },
  { key: 'teen_patti', to: '/teen-patti', className: 'game-nav-teenpatti', icon: 'fa-heart', label: 'Teen Patti', tag: '40X' },
  {
    key: 'dragon_tiger',
    to: '/dragon-tiger',
    className: 'game-nav-dragontiger',
    style: { background: 'linear-gradient(135deg, rgba(225, 29, 72, 0.15), rgba(30, 58, 138, 0.15))', border: '1px solid rgba(244, 63, 94, 0.4)' },
    icon: 'fa-dragon',
    iconStyle: { color: '#f59e0b' },
    label: 'Dragon Tiger',
    tag: '50X',
    tagStyle: { background: 'linear-gradient(135deg, #ef4444, #3b82f6)', color: '#fff' },
  },
  { key: 'roulette', to: '/roulette', className: 'game-nav-roulette', icon: 'fa-dharmachakra', label: 'Roulette 36x', tag: 'Live' },
  { key: 'aviator', to: '/aviator', className: 'game-nav-aviator', icon: 'fa-plane-departure', label: 'Aviator Crash', tag: '1000X' },
  { key: 'mines', to: '/mines', className: 'game-nav-mines', icon: 'fa-bomb', label: 'Mines 5x5', tag: 'Arcade' },
  { key: 'vortex', to: '/vortex', className: 'game-nav-vortex', icon: 'fa-arrows-spin', label: 'Vortex Wheel', tag: '200X' },
  { key: 'horse_racing', to: '/horse-racing', className: 'game-nav-horse', icon: 'fa-horse-head', label: 'Horse Racing', tag: 'Derby' },
];

const MOBILE_GAMES_GRID = [
  { key: 'mines', to: '/mines', cardClass: 'card-mines', icon: 'fa-bomb', title: 'Mines', tag: '10,000x Win', tagClass: 'text-success', badge: 'Hot', badgeClass: '' },
  { key: 'aviator', to: '/aviator', cardClass: 'card-aviator', icon: 'fa-plane-departure', title: 'Aviator', tag: 'Crash Flight', tagClass: 'text-danger', badge: 'Live', badgeClass: 'live' },
  { key: 'wingo', to: '/wingo', cardClass: 'card-wingo', icon: 'fa-dice-d6', title: 'WinGo Color', tag: '1-Min Predict', tagClass: 'text-info', badge: 'Fast', badgeClass: '' },
  { key: 'lottery', to: '/lottery', cardClass: 'card-lottery', icon: 'fa-dice', title: '2D Lottery', tag: '90x Payout', tagClass: 'text-warning', badge: '', badgeClass: '' },
  { key: 'vortex', to: '/vortex', cardClass: 'card-vortex', icon: 'fa-arrows-spin', title: 'Vortex', tag: 'Live Multiplier', tagClass: 'text-info', badge: '', badgeClass: '' },
  { key: 'andar_bahar', to: '/andar-bahar', cardClass: 'card-andar', icon: 'fa-diamond', title: 'Andar Bahar', tag: 'Card Classic', tagClass: 'text-warning', badge: '', badgeClass: '' },
  { key: 'teen_patti', to: '/teen-patti', cardClass: 'card-teenpatti', icon: 'fa-heart', title: 'Teen Patti', tag: '3-Card Live', tagClass: 'text-success', badge: '3 Card', badgeClass: '' },
  {
    key: 'dragon_tiger',
    to: '/dragon-tiger',
    cardClass: 'card-dragontiger',
    cardStyle: { background: 'linear-gradient(135deg, rgba(220, 38, 38, 0.15), rgba(37, 99, 235, 0.15))', border: '1px solid rgba(239, 68, 68, 0.35)' },
    icon: 'fa-dragon',
    iconStyle: { color: '#f59e0b' },
    title: 'Dragon Tiger',
    tag: '50x Suited Tie',
    tagClass: 'text-warning',
    badge: 'Live',
    badgeClass: 'live',
  },
  { key: 'roulette', to: '/roulette', cardClass: 'card-roulette', icon: 'fa-dharmachakra', title: 'Roulette', tag: '36x Payout', tagClass: 'text-warning', badge: 'Live', badgeClass: 'live' },
  { key: 'horse_racing', to: '/horse-racing', cardClass: 'card-horse-racing', icon: 'fa-horse-head', iconStyle: { color: '#f59e0b' }, title: 'Horse Racing', tag: 'Derby Live', tagClass: 'text-success', badge: 'Live', badgeClass: 'live' },
];

function limitStr(str, max) {
  if (!str) return '';
  return str.length > max ? `${str.slice(0, max)}...` : str;
}

function formatMoney(val, decimals = 2) {
  return Number(val || 0).toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function closeBootstrapOverlays() {
  if (typeof window === 'undefined') return;
  const bs = window.bootstrap;
  const offcanvasEl = document.getElementById('mobileProfileOffcanvas');
  if (offcanvasEl) {
    if (bs?.Offcanvas) {
      const inst = bs.Offcanvas.getInstance(offcanvasEl) || bs.Offcanvas.getOrCreateInstance(offcanvasEl);
      if (offcanvasEl.classList.contains('show')) inst.hide();
    }
    offcanvasEl.classList.remove('show');
  }
  const modalEl = document.getElementById('mobileGamesModal');
  if (modalEl) {
    if (bs?.Modal) {
      const inst = bs.Modal.getInstance(modalEl) || bs.Modal.getOrCreateInstance(modalEl);
      if (modalEl.classList.contains('show')) inst.hide();
    }
    modalEl.classList.remove('show');
  }
  document.querySelectorAll('.dropdown-menu.show').forEach((menu) => {
    menu.classList.remove('show');
  });
  document.querySelectorAll('.dropdown-toggle.show').forEach((btn) => {
    btn.classList.remove('show');
    btn.setAttribute('aria-expanded', 'false');
  });
  document.querySelectorAll('.offcanvas-backdrop, .modal-backdrop').forEach((el) => el.remove());
  document.body.classList.remove('modal-open');
  document.body.style.removeProperty('overflow');
  document.body.style.removeProperty('padding-right');
}

export default function Layout() {
  const { user, balance, siteConfig, flash, clearFlash, logout } = useAuth();
  const [supportOpen, setSupportOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isGameActive = GAME_ROUTES.some((p) => location.pathname.startsWith(p));
  const isGamesAnyActive = GAME_ROUTES.filter((p) => !p.includes('cricket')).some((p) =>
    location.pathname.startsWith(p)
  );

  useEffect(() => {
    applyRouteSeo(location.pathname, siteConfig?.site_name || 'S16B');
  }, [location.pathname, siteConfig?.site_name]);

  useEffect(() => {
    if (isGameActive) {
      document.body.classList.add('is-game-active');
    } else {
      document.body.classList.remove('is-game-active');
    }
    closeBootstrapOverlays();
  }, [isGameActive, location.pathname]);

  const isGameOn = (key) => {
    if (!siteConfig?.game_statuses || Object.keys(siteConfig.game_statuses).length === 0) return true;
    return siteConfig.game_statuses[key] !== false;
  };

  const supportEmail = siteConfig?.support_email || 'support@s16b.com';
  const siteName = siteConfig?.site_name || 'S16B';

  const handleLogout = async () => {
    const confirmed = await swalConfirm({
      title: 'Logout Account?',
      text: 'Are you sure you want to log out of S16B?',
      confirmText: 'Yes, Logout',
      icon: 'question',
    });
    if (!confirmed) return;
    closeBootstrapOverlays();
    logout();
    navigate('/', { replace: true });
    setTimeout(closeBootstrapOverlays, 50);
  };

  const emailSubject = encodeURIComponent(`Support Request - ${siteName}`);

  return (
    <div className="d-flex flex-column min-vh-100">
      {/* Main Navigation Header (2-Row Architecture) */}
      <header className="site-header">
        {/* Row 1: Brand & Top Main Options */}
        <div className="header-top-row">
          <div className="container-xl">
            <div className="d-flex align-items-center justify-content-between gap-3">
              {/* Left: Brand Logo & Tagline */}
              <Link to="/" className="brand-wrapper text-decoration-none" aria-label="S16B Home">
                <S16BLogo variant="header" siteName={siteName} />
              </Link>

              {/* Right Desktop */}
              <div className="d-none d-lg-flex align-items-center gap-2 flex-wrap">
                <Link to="/" className={`top-nav-link ${location.pathname === '/' ? 'active' : ''}`}>
                  <i className="fa-solid fa-house"></i>
                  <span>Home</span>
                </Link>

                {user ? (
                  <>
                    <Link to="/my-bets" className={`top-nav-link ${location.pathname === '/my-bets' ? 'active' : ''}`}>
                      <i className="fa-solid fa-receipt"></i>
                      <span>My Bets</span>
                    </Link>

                    <Link to="/wallet/transactions" className={`top-nav-link ${location.pathname === '/wallet/transactions' ? 'active' : ''}`}>
                      <i className="fa-solid fa-clock-rotate-left"></i>
                      <span>Passbook</span>
                    </Link>

                    <Link to="/wallet/withdraw" className="wallet-pill" title="Wallet Balance">
                      <i className="fa-solid fa-wallet text-info"></i>
                      <span className="wallet-amt" id="userWalletBalance">₹{formatMoney(balance, 2)}</span>
                    </Link>

                    <Link to="/wallet/withdraw" className="btn-withdraw-nav" title="Withdraw Funds">
                      <i className="fa-solid fa-arrow-up-from-bracket"></i>
                      <span>Withdraw</span>
                    </Link>

                    <Link to="/wallet/deposit" className="btn-deposit-nav" title="Deposit Balance">
                      <i className="fa-solid fa-plus-circle"></i>
                      <span>Deposit</span>
                    </Link>

                    <div className="dropdown">
                      <button
                        className="btn user-dropdown-btn dropdown-toggle d-flex align-items-center gap-2"
                        type="button"
                        data-bs-toggle="dropdown"
                        aria-expanded="false"
                      >
                        <div className="user-avatar-circle">
                          <i className="fa-solid fa-user"></i>
                        </div>
                        <span>{limitStr(user.name, 12)}</span>
                      </button>
                      <ul className="dropdown-menu dropdown-menu-end shadow-lg border-0 rounded-4 mt-2 p-2" style={{ minWidth: '250px' }}>
                        <li className="px-3 py-2 border-bottom mb-1">
                          <div className="fw-bold text-dark fs-6">{user.name}</div>
                          <div className="text-muted small">{user.phone}</div>
                          <div className="text-success small fw-bold mt-1">Balance: ₹{formatMoney(balance, 2)}</div>
                        </li>
                        <li>
                          <Link className="dropdown-item py-2 rounded-2 fw-semibold text-dark" to="/referral">
                            <i className="fa-solid fa-gift me-2 text-warning"></i>Refer &amp; Earn (Bonus)
                          </Link>
                        </li>
                        <li>
                          <Link className="dropdown-item py-2 rounded-2" to="/wallet/withdraw">
                            <i className="fa-solid fa-wallet me-2 text-info"></i>My Wallet
                          </Link>
                        </li>
                        <li>
                          <Link className="dropdown-item py-2 rounded-2" to="/wallet/withdraw">
                            <i className="fa-solid fa-money-bill-wave me-2 text-warning"></i>Withdraw Funds
                          </Link>
                        </li>
                        <li>
                          <Link className="dropdown-item py-2 rounded-2" to="/wallet/deposit">
                            <i className="fa-solid fa-qrcode me-2 text-success"></i>Deposit via QR
                          </Link>
                        </li>
                        <li>
                          <Link className="dropdown-item py-2 rounded-2" to="/my-bets">
                            <i className="fa-solid fa-receipt me-2 text-primary"></i>My Bets History
                          </Link>
                        </li>
                        <li>
                          <Link className="dropdown-item py-2 rounded-2" to="/wallet/transactions">
                            <i className="fa-solid fa-clock-rotate-left me-2 text-secondary"></i>Passbook / Transactions
                          </Link>
                        </li>
                        <li>
                          <Link className="dropdown-item py-2 rounded-2" to="/security">
                            <i className="fa-solid fa-shield-halved me-2 text-success"></i>Security &amp; Passwords
                          </Link>
                        </li>
                        {(user.role === 'admin' || user.admin_role) && (
                          <li>
                            <a
                              className="dropdown-item py-2 rounded-2 fw-bold text-primary"
                              href={ADMIN_PORTAL_URL}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <i className="fa-solid fa-shield-halved me-2"></i>Admin Panel
                            </a>
                          </li>
                        )}
                        <li>
                          <hr className="dropdown-divider my-1" />
                        </li>
                        <li>
                          <button type="button" onClick={handleLogout} className="dropdown-item py-2 rounded-2 text-danger fw-bold">
                            <i className="fa-solid fa-right-from-bracket me-2"></i>Logout
                          </button>
                        </li>
                      </ul>
                    </div>
                  </>
                ) : (
                  <>
                    <Link to="/login" className="top-nav-link">
                      <i className="fa-solid fa-receipt"></i>
                      <span>My Bets</span>
                    </Link>
                    <Link to="/login" className="top-nav-link">
                      <i className="fa-solid fa-clock-rotate-left"></i>
                      <span>Passbook</span>
                    </Link>
                    <Link to="/login" className="top-nav-link">
                      <i className="fa-solid fa-wallet"></i>
                      <span>Wallet</span>
                    </Link>
                    <Link to="/login" className="btn-withdraw-nav">
                      <i className="fa-solid fa-arrow-up-from-bracket"></i>
                      <span>Withdraw</span>
                    </Link>
                    <Link to="/login" className="btn-deposit-nav">
                      <i className="fa-solid fa-plus-circle"></i>
                      <span>Deposit</span>
                    </Link>
                    <Link to="/login" className="btn-login-nav">
                      <i className="fa-solid fa-user me-1"></i>
                      <span>My Profile</span>
                    </Link>
                    <Link
                      to="/register"
                      className="btn-deposit-nav"
                      style={{ background: 'linear-gradient(135deg, #0284c7, #0369a1)' }}
                      title="Register"
                    >
                      <i className="fa-solid fa-user-plus"></i>
                      <span>Register</span>
                    </Link>
                  </>
                )}
              </div>

              {/* Right Mobile: Wallet Balance Pill + Profile Button */}
              <div className="d-flex d-lg-none align-items-center gap-2">
                <Link
                  to={user ? '/wallet/withdraw' : '/login'}
                  className="wallet-pill-mobile"
                  title={user ? 'Wallet Balance' : 'Login to view balance'}
                >
                  <i className="fa-solid fa-wallet text-success" style={{ fontSize: '0.78rem' }}></i>
                  <span
                    className="font-monospace fw-bold text-dark"
                    id="mobileWalletBalance"
                    style={{ fontSize: '0.78rem' }}
                  >
                    ₹{formatMoney(user ? balance : 0, 2)}
                  </span>
                </Link>

                {user ? (
                  <button
                    type="button"
                    className="btn-mobile-profile-trigger d-flex align-items-center gap-2"
                    data-bs-toggle="offcanvas"
                    data-bs-target="#mobileProfileOffcanvas"
                    aria-controls="mobileProfileOffcanvas"
                    title="My Profile & Options"
                  >
                    <div className="user-avatar-mobile">
                      <i className="fa-solid fa-user"></i>
                    </div>
                    <span className="user-name-mobile">{limitStr(user.name, 8)}</span>
                    <i className="fa-solid fa-bars-staggered text-secondary ms-1" style={{ fontSize: '0.75rem' }}></i>
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn-mobile-profile-trigger d-flex align-items-center gap-2"
                    data-bs-toggle="offcanvas"
                    data-bs-target="#mobileProfileOffcanvas"
                    aria-controls="mobileProfileOffcanvas"
                    title="Profile & Options"
                  >
                    <div className="user-avatar-mobile">
                      <i className="fa-solid fa-user"></i>
                    </div>
                    <span className="user-name-mobile fw-bold">Profile</span>
                    <i className="fa-solid fa-bars-staggered text-secondary ms-1" style={{ fontSize: '0.75rem' }}></i>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Row 2: All Games in Premium Colored Buttons (Desktop & Mobile) */}
        <div className="header-games-bar">
          <div className="container-xl">
            <div className="games-scroll-strip">
              {HEADER_GAMES_NAV.map((gNav) =>
                isGameOn(gNav.key) ? (
                  <Link
                    key={gNav.key}
                    to={gNav.to}
                    className={`game-nav-btn ${gNav.className} ${location.pathname.startsWith(gNav.to) ? 'active' : ''}`}
                    style={gNav.style}
                  >
                    <span className="game-btn-icon" style={gNav.iconStyle}>
                      <i className={`fa-solid ${gNav.icon}`}></i>
                    </span>
                    <span>{gNav.label}</span>
                    <span className="game-btn-tag" style={gNav.tagStyle}>
                      {gNav.tag}
                    </span>
                  </Link>
                ) : (
                  <div
                    key={gNav.key}
                    className="game-nav-btn opacity-50"
                    style={{ cursor: 'not-allowed', pointerEvents: 'none', background: '#1e293b', borderColor: 'rgba(148, 163, 184, 0.25)' }}
                    title="Game Inactive"
                  >
                    <span className="game-btn-icon text-secondary">
                      <i className={`fa-solid ${gNav.icon}`}></i>
                    </span>
                    <span className="text-secondary">{gNav.label}</span>
                    <span className="game-btn-tag bg-secondary text-white">Inactive</span>
                  </div>
                )
              )}

              {/* Cricket Live Sports (Disabled in UI During Development) */}
              <div
                className="game-nav-btn game-nav-cricket opacity-50"
                style={{ cursor: 'not-allowed', pointerEvents: 'none', '--btn-accent': '#64748b' }}
                title={isGameOn('cricket') ? 'Under Development' : 'Game Inactive'}
              >
                <span className="game-btn-icon text-secondary">
                  <i className="fa-solid fa-baseball-bat-ball"></i>
                </span>
                <span className="text-secondary">Cricket Sports</span>
                <span className="game-btn-tag bg-secondary text-white">{isGameOn('cricket') ? 'In Dev' : 'Inactive'}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow-1">
        {flash?.text && (
          <div className="container-xl pt-3">
            <div
              className={`alert ${
                flash.type === 'error' ? 'alert-danger' : 'alert-success'
              } alert-dismissible fade show rounded-4 border-0 shadow-sm d-flex align-items-center gap-2 mb-0`}
              role="alert"
            >
              <i className={`fa-solid ${flash.type === 'error' ? 'fa-triangle-exclamation' : 'fa-circle-check'}`}></i>
              <span className="flex-grow-1 fw-semibold small">{flash.text}</span>
              <button type="button" className="btn-close" aria-label="Close" onClick={clearFlash}></button>
            </div>
          </div>
        )}
        <Outlet />
      </main>

      {/* Site Footer */}
      <footer className="site-footer mt-auto">
        <div className="container-xl">
          <div className="footer-content-row">
            <div className="footer-brand-group">
              <S16BLogo variant="footer" siteName={siteName} />
            </div>

            <ul className="footer-links">
              <li>
                <a href="#privacy">Privacy Policy</a>
              </li>
              <li className="footer-divider">|</li>
              <li>
                <a href="#terms">Terms &amp; Conditions</a>
              </li>
              <li className="footer-divider">|</li>
              <li>
                <a href="#disclaimer">Disclaimer</a>
              </li>
              <li className="footer-divider">|</li>
              <li>
                <a
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    setSupportOpen(true);
                  }}
                >
                  Contact Us
                </a>
              </li>
              <li className="footer-divider">|</li>
              <li>
                <a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer">
                  <i className="fa-brands fa-telegram text-info me-1"></i>Telegram
                </a>
              </li>
            </ul>

            <div className="footer-tz">— ALL TIMES IN INDIAN STANDARD TIME (IST)</div>
          </div>
        </div>
      </footer>

      {/* Floating Official Telegram & 24x7 Support Pills */}
      <div className="floating-support-container" id="floatingSupportWidget">
        <a
          href={TELEGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="floating-support-btn btn-floating-telegram"
          aria-label="Join S16B Official Telegram"
        >
          <span className="floating-support-icon">
            <i className="fa-brands fa-telegram"></i>
          </span>
          <span className="floating-support-label">Telegram</span>
        </a>
        <button
          type="button"
          onClick={() => setSupportOpen(true)}
          className="floating-support-btn btn-floating-support"
          aria-label="Open 24x7 Support"
          id="floatingEmailBtn"
        >
          <span className="floating-support-icon">
            <i className="fa-solid fa-headset"></i>
            <span className="support-online-dot" aria-hidden="true"></span>
          </span>
          <span className="floating-support-label">Support</span>
        </button>
      </div>

      {/* Responsive 24x7 Support Desk Modal */}
      {supportOpen && (
        <div
          className="support-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="supportDeskTitle"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSupportOpen(false);
          }}
        >
          <div className="support-modal-card">
            <div className="support-modal-header">
              <div className="d-flex align-items-center gap-2 min-w-0">
                <S16BMark size={34} />
                <div className="min-w-0">
                  <div className="d-flex align-items-center gap-2">
                    <h5 id="supportDeskTitle" className="fw-bold text-white mb-0 text-truncate" style={{ fontSize: '1rem', fontFamily: "'Outfit', sans-serif" }}>
                      {siteName} Support Desk
                    </h5>
                    <span className="badge rounded-pill bg-success bg-opacity-25 text-success border border-success border-opacity-50" style={{ fontSize: '0.62rem' }}>
                      24x7 LIVE
                    </span>
                  </div>
                  <div className="text-secondary text-truncate" style={{ fontSize: '0.72rem' }}>
                    Fast help for deposits, withdrawals &amp; rounds
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="btn-close btn-close-white flex-shrink-0"
                aria-label="Close support dialog"
                onClick={() => setSupportOpen(false)}
              ></button>
            </div>

            <div className="support-modal-body">
              <div
                className="support-email-card mb-3"
                style={{ background: 'linear-gradient(135deg, rgba(0, 136, 204, 0.18), rgba(14, 165, 233, 0.08))', borderColor: 'rgba(56, 189, 248, 0.35)' }}
              >
                <div className="d-flex align-items-center justify-content-between gap-2 mb-1">
                  <span className="text-uppercase text-info fw-bold" style={{ fontSize: '0.68rem', letterSpacing: '0.6px' }}>
                    <i className="fa-brands fa-telegram me-1"></i>Official Telegram Channel
                  </span>
                  <span className="badge rounded-pill bg-info bg-opacity-25 text-info" style={{ fontSize: '0.62rem' }}>
                    JOIN NOW
                  </span>
                </div>
                <div className="fw-bold text-white mb-1" style={{ fontSize: '0.92rem' }}>
                  @S16BGamingOfficial
                </div>
                <div className="text-white-50 mb-2" style={{ fontSize: '0.74rem' }}>
                  Live round updates, giveaway alerts, &amp; instant community notices
                </div>
                <a
                  href={TELEGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-sm w-100 fw-bold text-white rounded-3 py-2"
                  style={{ background: 'linear-gradient(135deg, #0088cc, #0ea5e9)', border: 'none' }}
                >
                  <i className="fa-brands fa-telegram me-1"></i> Join Telegram Channel
                </a>
              </div>

              <div className="support-email-card">
                <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
                  <span className="text-uppercase text-info fw-bold" style={{ fontSize: '0.68rem', letterSpacing: '0.6px' }}>
                    Official Support Email
                  </span>
                  <span className="text-success fw-semibold" style={{ fontSize: '0.7rem' }}>
                    <i className="fa-solid fa-bolt me-1"></i>Quick Reply
                  </span>
                </div>
                <div className="font-monospace fw-bold text-white text-break mb-3" style={{ fontSize: '0.9rem' }}>
                  {supportEmail}
                </div>
                <div className="row g-2">
                  <div className="col-6">
                    <button
                      type="button"
                      className="btn btn-sm w-100 fw-bold text-white rounded-3 py-2"
                      style={{ background: 'rgba(56, 189, 248, 0.18)', border: '1px solid rgba(56, 189, 248, 0.4)' }}
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(supportEmail);
                          swalToast('Support email copied!', 'success');
                        } catch {
                          swalToast(supportEmail, 'info');
                        }
                      }}
                    >
                      <i className="fa-regular fa-copy me-1"></i> Copy Email
                    </button>
                  </div>
                  <div className="col-6">
                    <a
                      href={`mailto:${supportEmail}?subject=${emailSubject}${
                        user ? `&body=${encodeURIComponent(`Player: ${user.name || ''} (${user.phone || user.id || ''})\nIssue: `)}` : ''
                      }`}
                      className="btn btn-sm w-100 fw-bold text-white rounded-3 py-2"
                      style={{ background: 'linear-gradient(135deg, #0284c7, #10b981)', border: 'none' }}
                    >
                      <i className="fa-solid fa-paper-plane me-1"></i> Send Email
                    </a>
                  </div>
                </div>
              </div>

              <div className="d-flex flex-column gap-2 mt-3">
                <div className="text-uppercase text-secondary fw-bold" style={{ fontSize: '0.68rem', letterSpacing: '0.5px' }}>
                  Quick Help Guide
                </div>
                <details className="support-faq-item">
                  <summary>Deposit pending or UTR issue?</summary>
                  <p>Check Passbook &gt; Deposit status. Keep your 12-digit UTR &amp; payment screenshot ready and email support with your registered mobile number.</p>
                </details>
                <details className="support-faq-item">
                  <summary>Withdrawal processing time?</summary>
                  <p>Withdrawals are reviewed by admin and settled directly to your saved UPI ID / Bank account. Track live status inside Wallet &gt; Passbook.</p>
                </details>
                <details className="support-faq-item">
                  <summary>Game bet or payout query?</summary>
                  <p>Open My Bets to copy your Round / Period ID and share it via email so our team can verify your ticket immediately.</p>
                </details>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile & Tablet Sticky Bottom Nav Bar */}
      <div className="mobile-bottom-nav d-lg-none" id="mobileBottomNav">
        <Link to="/" className={`mobile-nav-item ${location.pathname === '/' ? 'active' : ''}`}>
          <i className="fa-solid fa-house"></i>
          <span>Home</span>
        </Link>

        <button
          type="button"
          className={`mobile-nav-item btn-mobile-games ${isGamesAnyActive ? 'active' : ''}`}
          data-bs-toggle="modal"
          data-bs-target="#mobileGamesModal"
          title="Browse All Games"
        >
          <div className="games-center-pill">
            <i className="fa-solid fa-gamepad"></i>
          </div>
          <span>Games</span>
        </button>

        <Link to={user ? '/my-bets' : '/login'} className={`mobile-nav-item ${location.pathname === '/my-bets' ? 'active' : ''}`}>
          <i className="fa-solid fa-receipt"></i>
          <span>My Bets</span>
        </Link>

        <Link to={user ? '/referral' : '/login'} className={`mobile-nav-item ${location.pathname.startsWith('/referral') ? 'active' : ''}`}>
          <i className="fa-solid fa-gift text-warning"></i>
          <span>Refer</span>
        </Link>

        <Link to={user ? '/wallet/withdraw' : '/login'} className={`mobile-nav-item ${location.pathname.startsWith('/wallet') ? 'active' : ''}`}>
          <i className="fa-solid fa-wallet text-success"></i>
          <span>Wallet</span>
        </Link>
      </div>

      {/* Mobile Profile & Navigation Offcanvas Drawer */}
      <div
        className="offcanvas offcanvas-end mobile-profile-offcanvas"
        tabIndex="-1"
        id="mobileProfileOffcanvas"
        aria-labelledby="mobileProfileOffcanvasLabel"
      >
        <div className="offcanvas-header border-bottom border-secondary border-opacity-25 py-3 px-3">
          <div className="d-flex align-items-center gap-2 min-w-0">
            <S16BMark size={34} />
            <div className="min-w-0">
              <h5 className="offcanvas-title fw-bold text-white mb-0 text-truncate" id="mobileProfileOffcanvasLabel" style={{ fontFamily: "'Outfit', sans-serif" }}>
                {user ? 'My Account' : 'Welcome Player'}
              </h5>
              <div className="text-secondary small text-truncate" style={{ fontSize: '0.72rem' }}>
                {siteName} • Quick Menu
              </div>
            </div>
          </div>
          <button type="button" className="btn-close btn-close-white flex-shrink-0" data-bs-dismiss="offcanvas" aria-label="Close"></button>
        </div>

        <div className="offcanvas-body p-3">
          {user ? (
            <>
              <div className="profile-offcanvas-usercard mb-3">
                <div className="d-flex align-items-center gap-3 mb-3">
                  <div className="user-big-avatar">
                    <i className="fa-solid fa-user-tie"></i>
                  </div>
                  <div className="overflow-hidden">
                    <div className="fw-bold text-white fs-6 text-truncate">{user.name}</div>
                    <div className="text-secondary small font-monospace">{user.phone}</div>
                    <span
                      className="badge bg-primary bg-opacity-25 text-info border border-info border-opacity-25 rounded-pill px-2 py-0 mt-1"
                      style={{ fontSize: '0.68rem' }}
                    >
                      VIP PLAYER
                    </span>
                  </div>
                </div>

                <div
                  className="p-2 px-3 rounded-3 mb-3"
                  style={{ background: 'rgba(15, 23, 42, 0.7)', border: '1px solid rgba(56, 189, 248, 0.2)' }}
                >
                  <div className="d-flex align-items-center justify-content-between">
                    <span className="text-secondary small">Wallet Balance</span>
                    <span className="font-monospace fw-bold text-success fs-5">₹{formatMoney(balance, 2)}</span>
                  </div>
                </div>

                <div className="row g-2">
                  <div className="col-6">
                    <Link
                      to="/wallet/deposit"
                      onClick={closeBootstrapOverlays}
                      className="btn w-100 btn-sm fw-bold text-white py-2 rounded-3 d-flex align-items-center justify-content-center gap-2"
                      style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', boxShadow: '0 4px 12px rgba(16, 185, 129, 0.35)' }}
                    >
                      <i className="fa-solid fa-plus-circle"></i>
                      <span>Deposit</span>
                    </Link>
                  </div>
                  <div className="col-6">
                    <Link
                      to="/wallet/withdraw"
                      onClick={closeBootstrapOverlays}
                      className="btn w-100 btn-sm fw-bold text-white py-2 rounded-3 d-flex align-items-center justify-content-center gap-2"
                      style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', boxShadow: '0 4px 12px rgba(245, 158, 11, 0.35)' }}
                    >
                      <i className="fa-solid fa-arrow-up-from-bracket"></i>
                      <span>Withdraw</span>
                    </Link>
                  </div>
                </div>
              </div>

              <div className="profile-menu-section mb-2">
                <div className="text-uppercase text-secondary fw-bold px-2 mb-2" style={{ fontSize: '0.68rem', letterSpacing: '0.5px' }}>
                  Navigation Options
                </div>

                <Link to="/" onClick={closeBootstrapOverlays} className={`profile-menu-item ${location.pathname === '/' ? 'active' : ''}`}>
                  <div className="d-flex align-items-center gap-2 gap-sm-3 flex-grow-1 min-w-0">
                    <div className="profile-menu-icon" style={{ background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8' }}>
                      <i className="fa-solid fa-house"></i>
                    </div>
                    <div className="min-w-0">
                      <div className="profile-menu-title text-truncate">Home</div>
                      <div className="profile-menu-desc text-truncate">Return to casino lobby</div>
                    </div>
                  </div>
                  <i className="fa-solid fa-chevron-right text-secondary small flex-shrink-0 ms-2"></i>
                </Link>

                <Link to="/my-bets" onClick={closeBootstrapOverlays} className={`profile-menu-item ${location.pathname === '/my-bets' ? 'active' : ''}`}>
                  <div className="d-flex align-items-center gap-2 gap-sm-3 flex-grow-1 min-w-0">
                    <div className="profile-menu-icon" style={{ background: 'rgba(168, 85, 247, 0.15)', color: '#a855f7' }}>
                      <i className="fa-solid fa-receipt"></i>
                    </div>
                    <div className="min-w-0">
                      <div className="profile-menu-title text-truncate">My Bets</div>
                      <div className="profile-menu-desc text-truncate">Active &amp; settled bet slips</div>
                    </div>
                  </div>
                  <i className="fa-solid fa-chevron-right text-secondary small flex-shrink-0 ms-2"></i>
                </Link>

                <Link
                  to="/wallet/transactions"
                  onClick={closeBootstrapOverlays}
                  className={`profile-menu-item ${location.pathname === '/wallet/transactions' ? 'active' : ''}`}
                >
                  <div className="d-flex align-items-center gap-2 gap-sm-3 flex-grow-1 min-w-0">
                    <div className="profile-menu-icon" style={{ background: 'rgba(6, 182, 212, 0.15)', color: '#06b6d4' }}>
                      <i className="fa-solid fa-clock-rotate-left"></i>
                    </div>
                    <div className="min-w-0">
                      <div className="profile-menu-title text-truncate">Passbook</div>
                      <div className="profile-menu-desc text-truncate">Credit, debit &amp; win history</div>
                    </div>
                  </div>
                  <i className="fa-solid fa-chevron-right text-secondary small flex-shrink-0 ms-2"></i>
                </Link>

                <Link
                  to="/wallet/withdraw"
                  onClick={closeBootstrapOverlays}
                  className={`profile-menu-item ${location.pathname.startsWith('/wallet') ? 'active' : ''}`}
                >
                  <div className="d-flex align-items-center gap-2 gap-sm-3 flex-grow-1 min-w-0">
                    <div className="profile-menu-icon" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981' }}>
                      <i className="fa-solid fa-wallet"></i>
                    </div>
                    <div className="min-w-0">
                      <div className="profile-menu-title text-truncate">Wallet</div>
                      <div className="profile-menu-desc text-truncate">Balance &amp; account funds</div>
                    </div>
                  </div>
                  <i className="fa-solid fa-chevron-right text-secondary small flex-shrink-0 ms-2"></i>
                </Link>

                <Link to="/wallet/withdraw" onClick={closeBootstrapOverlays} className="profile-menu-item">
                  <div className="d-flex align-items-center gap-2 gap-sm-3 flex-grow-1 min-w-0">
                    <div className="profile-menu-icon" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b' }}>
                      <i className="fa-solid fa-arrow-up-from-bracket"></i>
                    </div>
                    <div className="min-w-0">
                      <div className="profile-menu-title text-truncate">Withdraw</div>
                      <div className="profile-menu-desc text-truncate">Instant bank &amp; UPI payout</div>
                    </div>
                  </div>
                  <i className="fa-solid fa-chevron-right text-secondary small flex-shrink-0 ms-2"></i>
                </Link>

                <Link to="/wallet/deposit" onClick={closeBootstrapOverlays} className="profile-menu-item">
                  <div className="d-flex align-items-center gap-2 gap-sm-3 flex-grow-1 min-w-0">
                    <div className="profile-menu-icon" style={{ background: 'rgba(34, 197, 94, 0.15)', color: '#22c55e' }}>
                      <i className="fa-solid fa-plus-circle"></i>
                    </div>
                    <div className="min-w-0">
                      <div className="profile-menu-title text-truncate">Deposit</div>
                      <div className="profile-menu-desc text-truncate">Fast UPI QR deposit</div>
                    </div>
                  </div>
                  <i className="fa-solid fa-chevron-right text-secondary small flex-shrink-0 ms-2"></i>
                </Link>

                <Link
                  to="/referral"
                  onClick={closeBootstrapOverlays}
                  className={`profile-menu-item ${location.pathname === '/referral' ? 'active' : ''}`}
                >
                  <div className="d-flex align-items-center gap-2 gap-sm-3 flex-grow-1 min-w-0">
                    <div className="profile-menu-icon" style={{ background: 'rgba(234, 179, 8, 0.15)', color: '#eab308' }}>
                      <i className="fa-solid fa-gift"></i>
                    </div>
                    <div className="min-w-0">
                      <div className="profile-menu-title text-truncate">Refer &amp; Earn</div>
                      <div className="profile-menu-desc text-truncate">Invite friends for bonus</div>
                    </div>
                  </div>
                  <i className="fa-solid fa-chevron-right text-secondary small flex-shrink-0 ms-2"></i>
                </Link>

                <Link
                  to="/security"
                  onClick={closeBootstrapOverlays}
                  className={`profile-menu-item ${location.pathname === '/security' ? 'active' : ''}`}
                >
                  <div className="d-flex align-items-center gap-2 gap-sm-3 flex-grow-1 min-w-0">
                    <div className="profile-menu-icon" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981' }}>
                      <i className="fa-solid fa-shield-halved"></i>
                    </div>
                    <div className="min-w-0">
                      <div className="profile-menu-title text-truncate">Security &amp; Passwords</div>
                      <div className="profile-menu-desc text-truncate">Login &amp; payment password</div>
                    </div>
                  </div>
                  <i className="fa-solid fa-chevron-right text-secondary small flex-shrink-0 ms-2"></i>
                </Link>

                {(user.role === 'admin' || user.admin_role) && (
                  <a
                    href={ADMIN_PORTAL_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={closeBootstrapOverlays}
                    className="profile-menu-item"
                  >
                    <div className="d-flex align-items-center gap-2 gap-sm-3 flex-grow-1 min-w-0">
                      <div className="profile-menu-icon" style={{ background: 'rgba(59, 130, 246, 0.15)', color: '#60a5fa' }}>
                        <i className="fa-solid fa-shield-halved"></i>
                      </div>
                      <div className="min-w-0">
                        <div className="profile-menu-title text-truncate">Admin Panel</div>
                        <div className="profile-menu-desc text-truncate">Manage site, bets &amp; controls</div>
                      </div>
                    </div>
                    <i className="fa-solid fa-arrow-up-right-from-square text-secondary small flex-shrink-0 ms-2"></i>
                  </a>
                )}
              </div>

              <div className="pt-2 border-top border-secondary border-opacity-25 mt-3">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn w-100 py-2 rounded-3 fw-bold d-flex align-items-center justify-content-center gap-2"
                  style={{ background: 'rgba(239, 68, 68, 0.12)', color: '#f87171', border: '1px solid rgba(239, 68, 68, 0.25)' }}
                >
                  <i className="fa-solid fa-right-from-bracket"></i>
                  <span>Logout Account</span>
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="profile-offcanvas-usercard mb-3 text-center py-4">
                <div className="mb-2 d-flex justify-content-center">
                  <S16BMark size={44} />
                </div>
                <h5 className="fw-bold text-white mb-1" style={{ fontFamily: "'Outfit', sans-serif" }}>
                  S16B
                </h5>
                <p className="text-secondary small mb-3">Join India&apos;s premier online gaming &amp; casino platform</p>
                <div className="d-grid gap-2">
                  <Link
                    to="/login"
                    onClick={closeBootstrapOverlays}
                    className="btn fw-bold text-white py-2 rounded-3"
                    style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', boxShadow: '0 4px 14px rgba(16, 185, 129, 0.4)' }}
                  >
                    <i className="fa-solid fa-right-to-bracket me-1"></i> Player Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={closeBootstrapOverlays}
                    className="btn fw-bold text-white py-2 rounded-3"
                    style={{ background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)', boxShadow: '0 4px 14px rgba(2, 132, 199, 0.4)' }}
                  >
                    <i className="fa-solid fa-user-plus me-1"></i> Register Now
                  </Link>
                </div>
              </div>

              <div className="profile-menu-section mb-2">
                <div className="text-uppercase text-secondary fw-bold px-2 mb-2" style={{ fontSize: '0.68rem', letterSpacing: '0.5px' }}>
                  Navigation Options
                </div>

                {[
                  { to: '/', icon: 'fa-house', bg: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', title: 'Home', desc: 'Return to casino lobby' },
                  { to: '/login', icon: 'fa-receipt', bg: 'rgba(168, 85, 247, 0.15)', color: '#a855f7', title: 'My Bets', desc: 'Login to view bets' },
                  { to: '/login', icon: 'fa-clock-rotate-left', bg: 'rgba(6, 182, 212, 0.15)', color: '#06b6d4', title: 'Passbook', desc: 'Login to view history' },
                  { to: '/login', icon: 'fa-wallet', bg: 'rgba(16, 185, 129, 0.15)', color: '#10b981', title: 'Wallet', desc: 'Login to manage wallet' },
                  { to: '/login', icon: 'fa-arrow-up-from-bracket', bg: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b', title: 'Withdraw', desc: 'Login to request payout' },
                  { to: '/login', icon: 'fa-plus-circle', bg: 'rgba(34, 197, 94, 0.15)', color: '#22c55e', title: 'Deposit', desc: 'Login to deposit balance' },
                  { to: '/login', icon: 'fa-user-circle', bg: 'rgba(14, 165, 233, 0.15)', color: '#0ea5e9', title: 'My Profile', desc: 'Login to your account' },
                ].map((item) => (
                  <Link key={item.title} to={item.to} onClick={closeBootstrapOverlays} className="profile-menu-item">
                    <div className="d-flex align-items-center gap-2 gap-sm-3 flex-grow-1 min-w-0">
                      <div className="profile-menu-icon" style={{ background: item.bg, color: item.color }}>
                        <i className={`fa-solid ${item.icon}`}></i>
                      </div>
                      <div className="min-w-0">
                        <div className="profile-menu-title text-truncate">{item.title}</div>
                        <div className="profile-menu-desc text-truncate">{item.desc}</div>
                      </div>
                    </div>
                    <i className="fa-solid fa-chevron-right text-secondary small flex-shrink-0 ms-2"></i>
                  </Link>
                ))}
              </div>
            </>
          )}

          {/* 24/7 Support & Telegram Info */}
          <div className="mt-3 p-3 rounded-3 text-center" style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
            <div className="small text-secondary mb-2">Need help? Connect 24/7</div>
            <div className="d-flex flex-wrap justify-content-center gap-2">
              <a
                href={TELEGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={closeBootstrapOverlays}
                className="btn btn-sm fw-bold text-white rounded-pill px-3 py-1"
                style={{ fontSize: '0.76rem', background: 'linear-gradient(135deg, #0088cc, #0ea5e9)', border: 'none' }}
              >
                <i className="fa-brands fa-telegram me-1"></i> Join Telegram
              </a>
              <button
                type="button"
                onClick={() => {
                  closeBootstrapOverlays();
                  setSupportOpen(true);
                }}
                className="btn btn-sm btn-outline-info rounded-pill px-3 py-1"
                style={{ fontSize: '0.76rem' }}
              >
                <i className="fa-solid fa-headset me-1"></i> {supportEmail}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Games Bottom Sheet Modal */}
      <div className="modal fade mobile-games-modal" id="mobileGamesModal" tabIndex="-1" aria-labelledby="mobileGamesModalLabel" aria-hidden="true">
        <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable" style={{ maxWidth: '480px' }}>
          <div className="modal-content">
            <div className="modal-header border-0 pb-1 pt-3 px-3">
              <div className="d-flex align-items-center gap-2">
                <div className="game-sheet-header-icon">
                  <i className="fa-solid fa-gamepad text-warning"></i>
                </div>
                <div>
                  <h5 className="modal-title fw-bold text-white mb-0" id="mobileGamesModalLabel" style={{ fontFamily: "'Outfit', sans-serif" }}>
                    Casino &amp; Arcade Games
                  </h5>
                  <div className="text-secondary small" style={{ fontSize: '0.72rem' }}>
                    Select any game to play instantly
                  </div>
                </div>
              </div>
              <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>

            <div className="modal-body p-3">
              <div className="row g-2">
                {MOBILE_GAMES_GRID.map((mGame) => (
                  <div key={mGame.key} className="col-6">
                    {isGameOn(mGame.key) ? (
                      <Link
                        to={mGame.to}
                        onClick={closeBootstrapOverlays}
                        className={`game-sheet-card ${mGame.cardClass} ${location.pathname.startsWith(mGame.to) ? 'is-active-game' : ''}`}
                        style={mGame.cardStyle}
                      >
                        <div className="game-sheet-icon" style={mGame.iconStyle}>
                          <i className={`fa-solid ${mGame.icon}`}></i>
                        </div>
                        <div className="game-sheet-info">
                          <div className="game-sheet-title">{mGame.title}</div>
                          <div className={`game-sheet-tag ${mGame.tagClass}`}>{mGame.tag}</div>
                        </div>
                        {mGame.badge ? <span className={`game-sheet-badge ${mGame.badgeClass}`}>{mGame.badge}</span> : null}
                      </Link>
                    ) : (
                      <div
                        className="game-sheet-card"
                        style={{ opacity: 0.55, cursor: 'not-allowed', pointerEvents: 'none', borderColor: 'rgba(100, 116, 139, 0.3)' }}
                        title="Game Inactive"
                      >
                        <div className="game-sheet-icon text-secondary">
                          <i className={`fa-solid ${mGame.icon}`}></i>
                        </div>
                        <div className="game-sheet-info">
                          <div className="game-sheet-title text-secondary">{mGame.title}</div>
                          <div className="game-sheet-tag text-muted">Paused</div>
                        </div>
                        <span className="game-sheet-badge bg-secondary text-white">Off</span>
                      </div>
                    )}
                  </div>
                ))}

                {/* Cricket Sports Disabled */}
                <div className="col-6">
                  <div
                    className="game-sheet-card"
                    style={{ opacity: 0.55, cursor: 'not-allowed', pointerEvents: 'none', borderColor: 'rgba(100, 116, 139, 0.3)' }}
                    title={isGameOn('cricket') ? 'Under Development' : 'Game Inactive'}
                  >
                    <div className="game-sheet-icon text-secondary">
                      <i className="fa-solid fa-baseball-bat-ball"></i>
                    </div>
                    <div className="game-sheet-info">
                      <div className="game-sheet-title text-secondary">Cricket Sports</div>
                      <div className="game-sheet-tag text-muted">{isGameOn('cricket') ? 'In Dev' : 'Paused'}</div>
                    </div>
                    <span className="game-sheet-badge bg-secondary text-white">{isGameOn('cricket') ? 'Soon' : 'Off'}</span>
                  </div>
                </div>
              </div>

              {user ? (
                <div
                  className="d-flex align-items-center justify-content-between p-2 mt-3 rounded-3"
                  style={{ background: 'rgba(15, 23, 42, 0.7)', border: '1px solid rgba(255,255,255,0.08)' }}
                >
                  <div className="d-flex align-items-center gap-2">
                    <i className="fa-solid fa-wallet text-info"></i>
                    <span className="text-secondary small">Balance:</span>
                    <span className="fw-bold text-success font-monospace">₹{formatMoney(balance, 2)}</span>
                  </div>
                  <Link
                    to="/wallet/deposit"
                    onClick={closeBootstrapOverlays}
                    className="btn btn-sm btn-success rounded-pill px-3 py-1 fw-bold"
                    style={{ fontSize: '0.78rem' }}
                  >
                    <i className="fa-solid fa-plus-circle me-1"></i> Deposit
                  </Link>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
