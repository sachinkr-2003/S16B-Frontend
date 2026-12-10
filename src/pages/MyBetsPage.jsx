import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../utils/api';

const GAME_TABS = [
  { key: 'all', label: 'All Games Bets', icon: 'fa-layer-group', countKey: 'total', route: '/' },
  { key: 'lottery', label: '2-Digit Lottery', icon: 'fa-dice text-info', countKey: 'lottery_count', route: '/lottery' },
  { key: 'wingo', label: 'WinGo Color Game', icon: 'fa-gamepad', countKey: 'wingo_count', gradient: 'linear-gradient(135deg, #ec4899, #8b5cf6)', route: '/wingo' },
  { key: 'andar_bahar', label: 'Andar Bahar', icon: 'fa-diamond text-warning', countKey: 'andar_count', gradient: 'linear-gradient(135deg, #f59e0b, #b45309)', route: '/andar-bahar' },
  { key: 'aviator', label: 'Aviator Crash', icon: 'fa-plane-departure text-danger', countKey: 'aviator_count', gradient: 'linear-gradient(135deg, #e11d48, #f97316)', route: '/aviator' },
  { key: 'mines', label: 'Mines 5x5', icon: 'fa-bomb text-success', countKey: 'mines_count', gradient: 'linear-gradient(135deg, #10b981, #059669)', route: '/mines' },
  { key: 'vortex', label: 'Vortex Wheel', icon: 'fa-arrows-spin text-info', countKey: 'vortex_count', gradient: 'linear-gradient(135deg, #06b6d4, #0284c7)', route: '/vortex' },
  { key: 'teen_patti', label: 'Teen Patti', icon: 'fa-heart text-danger', countKey: 'teen_patti_count', gradient: 'linear-gradient(135deg, #059669, #064e3b)', route: '/teen-patti' },
  { key: 'roulette', label: 'Roulette 36x', icon: 'fa-dharmachakra text-warning', countKey: 'roulette_count', gradient: 'linear-gradient(135deg, #f59e0b, #dc2626)', route: '/roulette' },
  { key: 'horse_racing', label: 'Derby Racing', icon: 'fa-horse-head text-success', countKey: 'horse_racing_count', gradient: 'linear-gradient(135deg, #10b981, #047857)', route: '/horse-racing' },
  { key: 'dragon_tiger', label: 'Dragon Tiger', icon: 'fa-dragon text-danger', countKey: 'dragon_tiger_count', gradient: 'linear-gradient(135deg, #dc2626, #2563eb)', route: '/dragon-tiger' },
  { key: 'cricket', label: 'Cricket Exchange', icon: 'fa-baseball-bat-ball text-primary', countKey: 'cricket_count', gradient: 'linear-gradient(135deg, #2563eb, #1d4ed8)', route: '/sports/cricket' },
];

const QUICK_DROPDOWN = [
  { to: '/lottery', icon: 'fa-dice', bg: 'bg-primary bg-opacity-10 text-primary', title: '2-Digit Lottery', desc: 'Hourly Slot Draws (XA–XJ) • 90X' },
  { to: '/wingo', icon: 'fa-gamepad', styleBg: 'linear-gradient(135deg, #ec4899, #8b5cf6)', title: 'WinGo Color Game', desc: '30s, 1m, 3m, 5m • Colors & Numbers' },
  { to: '/andar-bahar', icon: 'fa-diamond', styleBg: 'linear-gradient(135deg, #f59e0b, #b45309)', title: 'Andar Bahar Live', desc: '50:50 Card Battle • 1.95X Payout' },
  { to: '/aviator', icon: 'fa-plane-departure', styleBg: 'linear-gradient(135deg, #e11d48, #f97316)', title: 'Aviator Crash Live', desc: 'Next-Gen Multiplier • Cashout anytime' },
  { to: '/mines', icon: 'fa-bomb', styleBg: 'linear-gradient(135deg, #10b981, #059669)', title: 'Mines 5x5 Live', desc: 'Hypergeometric Multipliers • Instant Cashout' },
  { to: '/vortex', icon: 'fa-arrows-spin', styleBg: 'linear-gradient(135deg, #06b6d4, #0284c7)', title: 'Vortex Concentric Wheel', desc: '3-Tier Rings • Up to 200X & 50% Part Cashout' },
  { to: '/teen-patti', icon: 'fa-heart', styleBg: 'linear-gradient(135deg, #059669, #064e3b)', title: '20-20 Teen Patti', desc: '3-Card Indian Poker • Player A vs B' },
  { to: '/roulette', icon: 'fa-dharmachakra', styleBg: 'linear-gradient(135deg, #f59e0b, #dc2626)', title: 'European Roulette 36x', desc: 'Single Zero • Numbers & Outside Bets' },
  { to: '/horse-racing', icon: 'fa-horse-head', styleBg: 'linear-gradient(135deg, #10b981, #047857)', title: 'Live Horse Racing Derby', desc: '6 Thoroughbreds • Real-time Turf Sprint' },
  { to: '/dragon-tiger', icon: 'fa-dragon', styleBg: 'linear-gradient(135deg, #dc2626, #2563eb)', title: 'Dragon Tiger Live', desc: 'Dragon vs Tiger • Highest Card Wins' },
];

const fmtIst = (dt) =>
  dt
    ? new Date(dt).toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      })
    : '--';

export default function MyBetsPage() {
  const { user, balance } = useAuth();
  const [game, setGame] = useState('all');
  const [wingoDur, setWingoDur] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewMode, setViewMode] = useState('bets'); // 'bets' | 'transactions'
  const [page, setPage] = useState(1);
  const [selectedBet, setSelectedBet] = useState(null);
  const [data, setData] = useState({
    bets: [],
    counts: {},
    stats: { total_bets: 0, total_wagered: 0, total_won: 0, net_profit: 0 },
    pagination: null,
  });
  const [txnData, setTxnData] = useState({ total_credits: 0, total_debits: 0, transactions: [], pagination: null });

  const effectiveGame = game === 'wingo' && wingoDur ? `wingo_${wingoDur}` : game;

  useEffect(() => {
    if (!user || viewMode !== 'bets') return;
    const qs = new URLSearchParams({
      game: effectiveGame,
      status: statusFilter,
      page: String(page),
    });
    apiFetch(`/api/my-bets?${qs}`).then(({ ok, data: res }) => {
      if (ok && res.success) setData(res);
    });
  }, [user, effectiveGame, statusFilter, page, viewMode]);

  useEffect(() => {
    if (!user || viewMode !== 'transactions') return;
    apiFetch('/api/wallet/transactions?page=1&per_page=20').then(({ ok, data: res }) => {
      if (ok && res.success) setTxnData(res);
    });
  }, [user, viewMode]);

  if (!user) {
    return (
      <div className="container py-5 text-center">
        <div className="card border-0 shadow-sm rounded-4 p-4 mx-auto" style={{ maxWidth: '460px' }}>
          <p className="text-muted mb-3">Please login to view your bets &amp; activity hub.</p>
          <Link to="/login" className="btn btn-primary rounded-pill px-4 fw-bold">
            Login Now
          </Link>
        </div>
      </div>
    );
  }

  const counts = data.counts || {};
  const activeTabMeta = GAME_TABS.find((t) => t.key === game) || GAME_TABS[0];

  const renderGameBadge = (b) => {
    const g = b.game;
    const map = {
      lottery: <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-2 py-1 rounded-pill fw-bold"><i className="fa-solid fa-dice me-1"></i> 2-Digit Lottery</span>,
      andar_bahar: <span className="badge text-white px-2 py-1 rounded-pill fw-bold" style={{ background: 'linear-gradient(135deg, #f59e0b, #b45309)', fontSize: '0.75rem' }}><i className="fa-solid fa-diamond me-1"></i> Andar Bahar</span>,
      aviator: <span className="badge text-white px-2 py-1 rounded-pill fw-bold" style={{ background: 'linear-gradient(135deg, #e11d48, #f97316)', fontSize: '0.75rem' }}><i className="fa-solid fa-plane-departure me-1"></i> Aviator Crash</span>,
      mines: <span className="badge text-white px-2 py-1 rounded-pill fw-bold" style={{ background: 'linear-gradient(135deg, #10b981, #059669)', fontSize: '0.75rem' }}><i className="fa-solid fa-bomb me-1"></i> Mines 5x5</span>,
      vortex: <span className="badge text-white px-2 py-1 rounded-pill fw-bold" style={{ background: 'linear-gradient(135deg, #06b6d4, #0284c7)', fontSize: '0.75rem' }}><i className="fa-solid fa-arrows-spin me-1"></i> Vortex Wheel</span>,
      teen_patti: <span className="badge text-white px-2 py-1 rounded-pill fw-bold" style={{ background: 'linear-gradient(135deg, #059669, #064e3b)', fontSize: '0.75rem' }}><i className="fa-solid fa-heart me-1"></i> Teen Patti</span>,
      roulette: <span className="badge text-white px-2 py-1 rounded-pill fw-bold" style={{ background: 'linear-gradient(135deg, #f59e0b, #dc2626)', fontSize: '0.75rem' }}><i className="fa-solid fa-dharmachakra me-1"></i> Roulette 36x</span>,
      horse_racing: <span className="badge text-white px-2 py-1 rounded-pill fw-bold" style={{ background: 'linear-gradient(135deg, #10b981, #047857)', fontSize: '0.75rem' }}><i className="fa-solid fa-horse-head me-1"></i> Derby Racing</span>,
      dragon_tiger: <span className="badge text-white px-2 py-1 rounded-pill fw-bold" style={{ background: 'linear-gradient(135deg, #dc2626, #2563eb)', fontSize: '0.75rem' }}><i className="fa-solid fa-dragon me-1"></i> Dragon Tiger</span>,
      cricket: <span className="badge text-white px-2 py-1 rounded-pill fw-bold" style={{ background: 'linear-gradient(135deg, #2563eb, #1d4ed8)', fontSize: '0.75rem' }}><i className="fa-solid fa-baseball-bat-ball me-1"></i> Cricket</span>,
    };
    return map[g] || (
      <span className="badge text-white px-2 py-1 rounded-pill fw-bold" style={{ background: 'linear-gradient(135deg, #ec4899, #8b5cf6)', fontSize: '0.75rem' }}>
        <i className="fa-solid fa-gamepad me-1"></i> {b.game_label || g}
      </span>
    );
  };

  const renderStatusBadge = (status) => {
    const st = String(status || '').toLowerCase();
    if (st === 'won' || st === 'cashed_out') {
      return (
        <span className="badge bg-success-subtle text-success border border-success-subtle px-2 py-1 rounded-pill">
          <i className="fa-solid fa-trophy me-1"></i> {st === 'cashed_out' ? 'CASHED OUT' : 'WON'}
        </span>
      );
    }
    if (['lost', 'crashed', 'exploded', 'busted'].includes(st)) {
      return (
        <span className="badge bg-danger-subtle text-danger border border-danger-subtle px-2 py-1 rounded-pill text-uppercase">
          <i className="fa-solid fa-xmark me-1"></i> {st}
        </span>
      );
    }
    if (st === 'cancelled' || st === 'refunded' || st === 'void') {
      return (
        <span className="badge bg-secondary-subtle text-secondary border border-secondary-subtle px-2 py-1 rounded-pill text-uppercase">
          <i className="fa-solid fa-ban me-1"></i> {st}
        </span>
      );
    }
    return (
      <span className="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle px-2 py-1 rounded-pill text-uppercase">
        <i className="fa-solid fa-hourglass-half me-1"></i> {st || 'Pending'}
      </span>
    );
  };

  const pg = data.pagination;

  return (
    <div className="container-xl py-4">
      {/* Header & Action Row */}
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-4">
        <div>
          <h3 className="fw-bold mb-1 text-dark d-flex align-items-center gap-2">
            <span
              className="rounded-circle d-inline-flex align-items-center justify-content-center bg-primary bg-opacity-10 text-primary"
              style={{ width: '44px', height: '44px', fontSize: '1.25rem' }}
            >
              <i className="fa-solid fa-receipt"></i>
            </span>
            <span>My Bets &amp; Activity Hub</span>
          </h3>
          <p className="text-muted small mb-0">
            Live centralized tracking of your bets across all 11 arenas plus Debit &amp; Credit ledger.
          </p>
        </div>

        <div className="d-flex align-items-center gap-2 flex-wrap">
          {game !== 'all' && activeTabMeta.route ? (
            <Link to={activeTabMeta.route} className="btn btn-success rounded-pill px-3 py-2 fw-bold btn-sm shadow-sm">
              <i className="fa-solid fa-play me-1"></i> Play {activeTabMeta.label} Now
            </Link>
          ) : null}

          <div className="dropdown">
            <button
              className="btn btn-primary rounded-pill px-3 py-2 fw-bold shadow-sm dropdown-toggle d-inline-flex align-items-center gap-2"
              type="button"
              data-bs-toggle="dropdown"
              aria-expanded="false"
              style={{ background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)', border: 'none' }}
            >
              <i className="fa-solid fa-plus-circle"></i>
              <span>Place New Bet</span>
            </button>
            <ul className="dropdown-menu dropdown-menu-end shadow border-0 rounded-3 mt-2 p-2" style={{ minWidth: '270px', maxHeight: '380px', overflowY: 'auto' }}>
              <li>
                <span className="dropdown-header text-uppercase small fw-bold text-muted">Select Game to Play</span>
              </li>
              {QUICK_DROPDOWN.map((item) => (
                <li key={item.to}>
                  <Link className="dropdown-item py-2 rounded-2 d-flex align-items-center gap-3 mb-1" to={item.to}>
                    <span
                      className={`rounded-circle d-flex align-items-center justify-content-center ${item.bg || 'text-white'}`}
                      style={{ width: '36px', height: '36px', ...(item.styleBg ? { background: item.styleBg } : {}) }}
                    >
                      <i className={`fa-solid ${item.icon}`}></i>
                    </span>
                    <div>
                      <div className="fw-bold text-dark">{item.title}</div>
                      <div className="small text-muted" style={{ fontSize: '0.75rem' }}>
                        {item.desc}
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <Link to="/wallet/deposit" className="btn btn-outline-success rounded-pill px-3 py-2 fw-bold btn-sm">
            <i className="fa-solid fa-arrow-down me-1"></i> Deposit
          </Link>
          <Link to="/wallet/withdraw" className="btn btn-outline-warning text-dark rounded-pill px-3 py-2 fw-bold btn-sm">
            <i className="fa-solid fa-arrow-up me-1"></i> Withdraw
          </Link>
        </div>
      </div>

      {/* 4 Overview Stats Cards */}
      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white" style={{ borderLeft: '4px solid #0284c7' }}>
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <div className="text-muted small fw-bold text-uppercase" style={{ fontSize: '0.75rem' }}>Total Bets Placed</div>
                <div className="fs-4 fw-bold text-dark mt-1">{Number(data.stats.total_bets || 0).toLocaleString('en-IN')}</div>
                <div className="small text-muted mt-1" style={{ fontSize: '0.72rem' }}>
                  Lot:{counts.lottery_count || 0} • WGo:{counts.wingo_count || 0} • Av:{counts.aviator_count || 0} • Mn:{counts.mines_count || 0}
                </div>
              </div>
              <div className="rounded-circle d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px', background: 'rgba(2, 132, 199, 0.12)', color: '#0284c7', fontSize: '1.3rem' }}>
                <i className="fa-solid fa-receipt"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white" style={{ borderLeft: '4px solid #3b82f6' }}>
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <div className="text-muted small fw-bold text-uppercase" style={{ fontSize: '0.75rem' }}>Total Wagered</div>
                <div className="fs-4 fw-bold text-primary mt-1 font-monospace">₹{Number(data.stats.total_wagered || 0).toFixed(2)}</div>
                <div className="small text-muted mt-1" style={{ fontSize: '0.78rem' }}>Debited across rounds</div>
              </div>
              <div className="rounded-circle d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px', background: 'rgba(59, 130, 246, 0.12)', color: '#3b82f6', fontSize: '1.3rem' }}>
                <i className="fa-solid fa-coins"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white" style={{ borderLeft: '4px solid #10b981' }}>
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <div className="text-muted small fw-bold text-uppercase" style={{ fontSize: '0.75rem' }}>Total Winnings Won</div>
                <div className="fs-4 fw-bold text-success mt-1 font-monospace">+₹{Number(data.stats.total_won || 0).toFixed(2)}</div>
                <div className="small text-muted mt-1" style={{ fontSize: '0.78rem' }}>Credited directly to wallet</div>
              </div>
              <div className="rounded-circle d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px', background: 'rgba(16, 185, 129, 0.12)', color: '#10b981', fontSize: '1.3rem' }}>
                <i className="fa-solid fa-trophy"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm rounded-4 h-100 p-3" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', color: '#fff' }}>
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <div className="text-light opacity-75 small fw-bold text-uppercase" style={{ fontSize: '0.75rem' }}>Current Balance</div>
                <div className="fs-4 fw-bold text-warning mt-1 font-monospace">₹{Number(balance || 0).toFixed(2)}</div>
                <div className="small text-white-50 mt-1" style={{ fontSize: '0.78rem' }}>Ready to wager or withdraw</div>
              </div>
              <div className="rounded-circle d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px', background: 'rgba(245, 158, 11, 0.2)', color: '#f59e0b', fontSize: '1.3rem' }}>
                <i className="fa-solid fa-wallet"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Hub Tabs */}
      <div className="card border-0 shadow-sm rounded-4 p-2 mb-4 bg-white">
        <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
          <ul className="nav nav-pills gap-1 flex-wrap">
            {GAME_TABS.map((t) => {
              const isAct = viewMode === 'bets' && game === t.key;
              const cnt = Number(counts[t.countKey] || 0);
              return (
                <li key={t.key} className="nav-item">
                  <button
                    type="button"
                    onClick={() => {
                      setViewMode('bets');
                      setGame(t.key);
                      setWingoDur('');
                      setPage(1);
                    }}
                    className={`nav-link rounded-pill fw-bold px-3 py-2 d-flex align-items-center gap-1 ${isAct ? 'active text-white shadow-sm' : 'text-secondary'}`}
                    style={isAct ? (t.gradient ? { background: t.gradient } : { background: '#0284c7' }) : undefined}
                  >
                    <i className={`fa-solid ${t.icon} me-1`}></i>
                    <span>{t.label}</span>
                    {cnt > 0 ? (
                      <span className={`badge rounded-pill ms-1 ${isAct ? 'bg-white text-dark' : 'bg-light text-dark border'}`}>{cnt}</span>
                    ) : null}
                  </button>
                </li>
              );
            })}
            <li className="nav-item">
              <button
                type="button"
                onClick={() => setViewMode('transactions')}
                className={`nav-link rounded-pill fw-bold px-3 py-2 ${
                  viewMode === 'transactions' ? 'active bg-warning text-dark shadow-sm' : 'text-secondary'
                }`}
              >
                <i className="fa-solid fa-clock-rotate-left me-1"></i> Debit &amp; Credit History
              </button>
            </li>
          </ul>
        </div>

        {/* WinGo Timer Sub-Filter */}
        {viewMode === 'bets' && game === 'wingo' ? (
          <div className="px-2 pt-2 mt-2 border-top d-flex align-items-center gap-2 flex-wrap">
            <span className="small text-muted fw-bold">Timer Mode:</span>
            {['', '30s', '1m', '3m', '5m'].map((dur) => (
              <button
                key={dur || 'all'}
                type="button"
                onClick={() => {
                  setWingoDur(dur);
                  setPage(1);
                }}
                className={`btn btn-sm rounded-pill fw-bold ${wingoDur === dur ? 'btn-primary' : 'btn-outline-secondary'}`}
              >
                {dur ? `WinGo ${dur.toUpperCase()}` : 'All WinGo Modes'}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {viewMode === 'transactions' ? (
        <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4 bg-white">
          <div className="p-3 border-bottom d-flex justify-content-between align-items-center flex-wrap gap-2">
            <h6 className="fw-bold mb-0">
              <i className="fa-solid fa-clock-rotate-left text-warning me-2"></i>Recent Passbook Entries
            </h6>
            <Link to="/wallet/transactions" className="btn btn-sm btn-outline-primary rounded-pill fw-bold">
              Open Full Passbook &rarr;
            </Link>
          </div>
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light small text-muted">
                <tr>
                  <th className="ps-3">Txn ID</th>
                  <th>Date (IST)</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Balance After</th>
                  <th>Status</th>
                  <th className="pe-3">Notes</th>
                </tr>
              </thead>
              <tbody>
                {!txnData.transactions?.length ? (
                  <tr>
                    <td colSpan={7} className="text-center py-5 text-muted">
                      No transactions found yet.
                    </td>
                  </tr>
                ) : (
                  txnData.transactions.map((txn) => {
                    const isCredit =
                      ['deposit', 'bet_won', 'bet_refund', 'referral_commission'].includes(txn.type) ||
                      (txn.type === 'admin_adjustment' && txn.balanceAfter >= txn.balanceBefore);
                    return (
                      <tr key={txn._id}>
                        <td className="ps-3 font-monospace small text-muted">#{String(txn._id).slice(-6)}</td>
                        <td className="small">{fmtIst(txn.createdAt)}</td>
                        <td>
                          <span className="badge bg-light text-dark border rounded-pill">{txn.type}</span>
                        </td>
                        <td className={`font-monospace fw-bold ${isCredit ? 'text-success' : 'text-danger'}`}>
                          {isCredit ? '+' : '-'}₹{Number(txn.amount || 0).toFixed(2)}
                        </td>
                        <td className="font-monospace fw-bold">₹{Number(txn.balanceAfter || 0).toFixed(2)}</td>
                        <td>
                          <span className="badge bg-light text-dark border text-uppercase">{txn.status}</span>
                        </td>
                        <td className="pe-3 small text-muted">{txn.adminNotes || txn.notes || '-'}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <>
          {/* Status Filter Pills */}
          <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
            <div className="d-flex gap-2 flex-wrap">
              {[
                { k: 'all', label: 'All Status', cls: 'btn-dark', out: 'btn-outline-secondary' },
                { k: 'pending', label: 'Pending', cls: 'btn-warning text-dark', out: 'btn-outline-warning text-dark' },
                { k: 'won', label: 'Won', cls: 'btn-success', out: 'btn-outline-success' },
                { k: 'lost', label: 'Lost', cls: 'btn-danger', out: 'btn-outline-danger' },
              ].map((st) => (
                <button
                  key={st.k}
                  type="button"
                  onClick={() => {
                    setStatusFilter(st.k);
                    setPage(1);
                  }}
                  className={`btn btn-sm rounded-pill fw-bold ${statusFilter === st.k ? st.cls : st.out}`}
                >
                  {st.label}
                </button>
              ))}
            </div>
            <div className="text-muted small">
              Showing <strong>{pg ? `${data.bets.length} of ${pg.total}` : data.bets.length}</strong> total bets
            </div>
          </div>

          {/* 10-Column Bets Table Card */}
          <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4 bg-white">
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light small text-muted">
                  <tr>
                    <th className="ps-3">Bet ID</th>
                    <th>Game</th>
                    <th>Round / Period</th>
                    <th>Chosen Selection</th>
                    <th>Multiplier</th>
                    <th>Stake Amount</th>
                    <th>Winnings</th>
                    <th>Status</th>
                    <th>Placed Time</th>
                    <th className="pe-3 text-end">Details</th>
                  </tr>
                </thead>
                <tbody>
                  {data.bets.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="text-center py-5 text-muted">
                        <div className="mb-3 fw-semibold">No bets found for this selection. Jump into any game to place your first bet!</div>
                        <div className="d-flex flex-wrap justify-content-center gap-2">
                          {QUICK_DROPDOWN.map((item) => (
                            <Link key={item.to} to={item.to} className="btn btn-sm btn-outline-primary rounded-pill px-3 fw-semibold">
                              <i className={`fa-solid ${item.icon} me-1`}></i> Play {item.title.split(' ')[0]}
                            </Link>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ) : (
                    data.bets.map((b) => {
                      const st = String(b.status || '').toLowerCase();
                      const won = st === 'won' || st === 'cashed_out';
                      const comm = Number(b.commission_amount || 0);
                      return (
                        <tr key={b.id}>
                          <td className="ps-3 font-monospace small fw-bold text-primary">{b.bet_code || `#${b.id.slice(-6)}`}</td>
                          <td>{renderGameBadge(b)}</td>
                          <td className="font-monospace small text-muted">{b.round_id}</td>
                          <td className="fw-bold text-dark">{b.detail}</td>
                          <td>
                            <span className="badge bg-dark font-monospace">{b.multiplier || '-'}</span>
                          </td>
                          <td className="font-monospace fw-bold text-dark">₹{Number(b.amount || 0).toFixed(2)}</td>
                          <td className={`font-monospace fw-bold ${won ? 'text-success' : 'text-muted'}`}>
                            {won ? (
                              <div>
                                +₹{Number(b.win_amount || 0).toFixed(2)}
                                {comm > 0 ? <div className="small text-muted fw-normal">(-₹{comm.toFixed(2)} fee)</div> : null}
                              </div>
                            ) : (
                              '-'
                            )}
                          </td>
                          <td>{renderStatusBadge(b.status)}</td>
                          <td className="small text-muted">{fmtIst(b.created_at)}</td>
                          <td className="pe-3 text-end">
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-secondary rounded-pill px-3 fw-semibold"
                              onClick={() => setSelectedBet(b)}
                            >
                              <i className="fa-solid fa-eye me-1"></i> Details
                            </button>
                          </td>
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
                  Page {pg.page} of {pg.last_page} ({pg.total} bets)
                </span>
                <div className="btn-group btn-group-sm">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    disabled={pg.page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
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
        </>
      )}

      {/* #betDetailModal */}
      {selectedBet ? (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.65)' }} tabIndex="-1" onClick={() => setSelectedBet(null)}>
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content border-0 rounded-4 shadow-lg overflow-hidden">
              <div className="modal-header bg-dark text-white border-0 py-3">
                <h6 className="modal-title fw-bold">
                  <i className="fa-solid fa-ticket me-2 text-warning"></i>
                  Bet Details • {selectedBet.bet_code}
                </h6>
                <button type="button" className="btn-close btn-close-white" onClick={() => setSelectedBet(null)}></button>
              </div>
              <div className="modal-body p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div>{renderGameBadge(selectedBet)}</div>
                  <div>{renderStatusBadge(selectedBet.status)}</div>
                </div>
                <table className="table table-sm table-borderless mb-0 small">
                  <tbody>
                    <tr>
                      <td className="text-muted">Round / Period:</td>
                      <td className="fw-bold font-monospace text-end">{selectedBet.round_id}</td>
                    </tr>
                    <tr>
                      <td className="text-muted">Selection:</td>
                      <td className="fw-bold text-end">{selectedBet.detail}</td>
                    </tr>
                    <tr>
                      <td className="text-muted">Stake Amount:</td>
                      <td className="fw-bold font-monospace text-end">₹{Number(selectedBet.amount || 0).toFixed(2)}</td>
                    </tr>
                    <tr>
                      <td className="text-muted">Multiplier / Odds:</td>
                      <td className="fw-bold font-monospace text-end">{selectedBet.multiplier || '-'}</td>
                    </tr>
                    <tr>
                      <td className="text-muted">Platform Fee:</td>
                      <td className="fw-bold font-monospace text-end text-muted">
                        ₹{Number(selectedBet.commission_amount || 0).toFixed(2)}
                      </td>
                    </tr>
                    <tr>
                      <td className="text-muted">Total Payout:</td>
                      <td className="fw-bold font-monospace text-end text-success fs-6">
                        ₹{Number(selectedBet.win_amount || 0).toFixed(2)}
                      </td>
                    </tr>
                    {selectedBet.meta?.auto_cashout ? (
                      <tr>
                        <td className="text-muted">Auto Cashout Target:</td>
                        <td className="fw-bold font-monospace text-end">{selectedBet.meta.auto_cashout}x</td>
                      </tr>
                    ) : null}
                    {selectedBet.meta?.round_crash_multiplier ? (
                      <tr>
                        <td className="text-muted">Round Crash Point:</td>
                        <td className="fw-bold font-monospace text-end text-danger">
                          {Number(selectedBet.meta.round_crash_multiplier).toFixed(2)}x
                        </td>
                      </tr>
                    ) : null}
                    {selectedBet.meta?.mines_count ? (
                      <tr>
                        <td className="text-muted">Mines Board:</td>
                        <td className="fw-bold text-end">
                          {selectedBet.meta.mines_count} Mines • {selectedBet.meta.revealed_count} Safe Coins
                        </td>
                      </tr>
                    ) : null}
                    {selectedBet.meta?.part_cashed_out ? (
                      <tr>
                        <td className="text-muted">50% Part Cashout:</td>
                        <td className="fw-bold text-end text-info">
                          ₹{Number(selectedBet.meta.part_cashout_amount || 0).toFixed(2)}
                        </td>
                      </tr>
                    ) : null}
                    {selectedBet.meta?.winning_number !== undefined && selectedBet.meta?.winning_number !== null ? (
                      <tr>
                        <td className="text-muted">Wheel Outcome:</td>
                        <td className="fw-bold text-end text-uppercase">
                          #{selectedBet.meta.winning_number} ({selectedBet.meta.winning_color})
                        </td>
                      </tr>
                    ) : null}
                    <tr>
                      <td className="text-muted">Placed At (IST):</td>
                      <td className="fw-semibold text-end">{fmtIst(selectedBet.created_at)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="modal-footer border-0 bg-light py-2">
                <button type="button" className="btn btn-sm btn-secondary rounded-pill px-4" onClick={() => setSelectedBet(null)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
