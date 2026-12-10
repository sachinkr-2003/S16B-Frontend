import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getRoundUsersCount } from '../utils/roundPlayers';

export function RoundPlayersBadge({ gameKey, roundId = '', serverCount = null, className = '' }) {
  const count = getRoundUsersCount(gameKey, roundId, serverCount);
  return (
    <span
      className={`badge rounded-pill d-inline-flex align-items-center gap-1 font-monospace fw-bold px-2 px-sm-3 py-1 ${className}`}
      style={{
        background: 'rgba(16, 185, 129, 0.14)',
        border: '1px solid rgba(16, 185, 129, 0.42)',
        color: '#34d399',
        fontSize: '0.74rem',
      }}
      title="Live active players in this round"
    >
      <span
        style={{
          width: '7px',
          height: '7px',
          borderRadius: '50%',
          background: '#10b981',
          boxShadow: '0 0 8px #10b981',
          display: 'inline-block',
        }}
      ></span>
      <i className="fa-solid fa-users"></i>
      <span>{count.toLocaleString('en-IN')} Playing</span>
    </span>
  );
}

export function useGameActive(gameKey, externalInactive = false) {
  const { siteConfig } = useAuth();
  const statuses = siteConfig?.game_statuses || {};
  const isConfigOff = gameKey in statuses && statuses[gameKey] === false;
  return !externalInactive && !isConfigOff;
}

export function GameMaintenanceBanner({ gameName, message }) {
  const { siteConfig } = useAuth();
  return (
    <div className="container-xl py-4">
      <div
        className="rounded-4 p-4 p-md-5 text-center shadow-lg border border-danger border-opacity-50"
        style={{ background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)', color: '#f8fafc' }}
      >
        <div
          className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
          style={{ width: '68px', height: '68px', background: 'rgba(239, 68, 68, 0.16)', border: '1px solid rgba(239, 68, 68, 0.45)' }}
        >
          <i className="fa-solid fa-triangle-exclamation text-danger fs-2"></i>
        </div>
        <h4 className="fw-bold text-white mb-2">{gameName || 'Game'} is Currently Under Maintenance</h4>
        <p className="text-white-50 small mx-auto mb-4" style={{ maxWidth: '480px' }}>
          {message || 'This arena has been temporarily paused by the administrator. Active tickets are safe and payouts remain intact.'}
        </p>
        <div className="d-flex justify-content-center gap-2 flex-wrap">
          <Link to="/" className="btn btn-primary rounded-pill fw-bold px-4">
            <i className="fa-solid fa-house me-2"></i>Return to Casino Lobby
          </Link>
          <a
            href={`mailto:${siteConfig?.support_email || 'support@s16b.com'}`}
            className="btn btn-outline-info rounded-pill fw-bold px-4"
          >
            <i className="fa-solid fa-envelope me-2"></i>Contact Support
          </a>
        </div>
      </div>
    </div>
  );
}
