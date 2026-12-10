import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { GameMaintenanceBanner, RoundPlayersBadge, useGameActive } from '../../components/GameGuard';
import { useAuth } from '../../context/AuthContext';
import { DRAGON_TIGER_CSS } from '../../styles/dragonTigerCss';
import { apiFetch } from '../../utils/api';
import { playCardFlipSound, playChipSound, playWinChime } from '../../utils/sound';

const SUIT_SYM = { S: '♠', H: '♥', D: '♦', C: '♣' };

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

function DTCard3D({ card, sideLabel, iconClass, flipped }) {
  const sym = card ? SUIT_SYM[card.suit] || card.suit || '♠' : '♠';
  const isRed = card && (card.suit === 'H' || card.suit === 'D');
  const val = card?.rank || '?';

  return (
    <div className="dt-card-slot">
      <div className={`dt-card-inner ${flipped && card ? 'flipped' : ''}`}>
        <div className="dt-card-face dt-card-back">
          <i className={`fa-solid ${iconClass} fs-1 opacity-75`}></i>
          <div className="small fw-bold mt-2">{sideLabel}</div>
        </div>
        <div className={`dt-card-face dt-card-front ${isRed ? 'card-red' : 'card-black'}`}>
          <div className="dt-card-corner-top">
            <span className="dt-card-val">{val}</span>
            <span className="dt-card-sym">{sym}</span>
          </div>
          <div className="dt-card-center-sym">{sym}</div>
          <div className="dt-card-corner-bottom">
            <span className="dt-card-val">{val}</span>
            <span className="dt-card-sym">{sym}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DragonTigerPage() {
  const { user, balance, setBalance } = useAuth();
  const [status, setStatus] = useState(null);
  const [remaining, setRemaining] = useState(25);
  const [chip, setChip] = useState(10);
  const [customInput, setCustomInput] = useState('');
  const [myBets, setMyBets] = useState([]);
  const [roundHistory, setRoundHistory] = useState([]);
  const [activeTab, setActiveTab] = useState('mybets');
  const [msg, setMsg] = useState(null);
  const [winToast, setWinToast] = useState(null);
  const [flipState, setFlipState] = useState(0); // 0=hidden, 1=dragon, 2=dragon+tiger
  const [inactiveMsg, setInactiveMsg] = useState('');

  const roundRef = useRef('');
  const shownWinRoundRef = useRef('');
  const gameAllowed = useGameActive('dragon_tiger', Boolean(inactiveMsg));

  const loadStatus = useCallback(async () => {
    const { ok, status: code, data } = await apiFetch('/api/dragon-tiger/status');
    if (code === 403 && data?.game_inactive) {
      setInactiveMsg(data.message || 'Dragon Tiger is currently paused.');
      return;
    }
    if (ok && data.success) {
      setInactiveMsg('');
      if (data.round_id !== roundRef.current) {
        roundRef.current = data.round_id;
        setFlipState(0);
      }
      setStatus(data);
      setRemaining(data.remaining_seconds);
      if (user && typeof data.balance === 'number') setBalance(data.balance);
      if (data.latest_win?.round_id && shownWinRoundRef.current !== data.latest_win.round_id) {
        shownWinRoundRef.current = data.latest_win.round_id;
        setWinToast(data.latest_win);
        playWinChime(true);
        setTimeout(() => setWinToast(null), 4000);
      }
    }
  }, [setBalance, user]);

  const loadMyBets = useCallback(async () => {
    if (!user) return;
    const { ok, data } = await apiFetch('/api/dragon-tiger/my-bets');
    if (ok && data.success) setMyBets(data.bets || []);
  }, [user]);

  const loadHistory = useCallback(async () => {
    const { ok, data } = await apiFetch('/api/dragon-tiger/history');
    if (ok && data.success) setRoundHistory(data.history || []);
  }, []);

  useEffect(() => {
    loadStatus();
    loadMyBets();
    loadHistory();
    const poll = setInterval(() => {
      loadStatus();
      loadMyBets();
    }, 1500);
    return () => clearInterval(poll);
  }, [loadHistory, loadMyBets, loadStatus]);

  useEffect(() => {
    const t = setInterval(() => setRemaining((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, []);

  // Staggered card flip in locked window / after round settles
  useEffect(() => {
    if (!status?.is_locked && remaining > 5) {
      setFlipState(0);
      return undefined;
    }
    if (!status?.last_round) return undefined;
    if (flipState >= 2) return undefined;
    const t = setTimeout(() => {
      playCardFlipSound(true);
      setFlipState((s) => s + 1);
    }, flipState === 0 ? 250 : 450);
    return () => clearTimeout(t);
  }, [flipState, remaining, status?.is_locked, status?.last_round]);

  const minBet = Number(status?.min_bet ?? 5);
  const maxBet = Number(status?.max_bet ?? 25000);

  const placeBetOn = async (betType) => {
    if (!user) {
      setMsg({ type: 'error', text: 'Please login first.' });
      return;
    }
    if (status?.is_locked) {
      setMsg({ type: 'error', text: 'Betting is locked for this round.' });
      return;
    }
    if (chip < minBet || chip > maxBet) {
      setMsg({ type: 'error', text: `Bet must be between ₹${minBet} and ₹${maxBet}.` });
      return;
    }
    const { ok, data } = await apiFetch('/api/dragon-tiger/place-bet', {
      method: 'POST',
      body: JSON.stringify({ bet_type: betType, amount: chip }),
    });
    setMsg({ type: ok && data.success ? 'success' : 'error', text: data.message });
    if (ok && data.success) {
      playChipSound(true);
      setBalance(data.new_balance);
      loadStatus();
      loadMyBets();
    }
  };

  if (!gameAllowed) {
    return <GameMaintenanceBanner gameName="Dragon Tiger Live" message={inactiveMsg} />;
  }

  const last = status?.last_round;
  const roadmap = status?.roadmap || [];
  const totalR = Math.max(1, roadmap.length);
  const dragonPct = roadmap.length ? Math.round((roadmap.filter((r) => r.winner === 'dragon').length / totalR) * 100) : 45;
  const tigerPct = roadmap.length ? Math.round((roadmap.filter((r) => r.winner === 'tiger').length / totalR) * 100) : 45;
  const tiePct = Math.max(0, 100 - dragonPct - tigerPct);

  const duration = Number(status?.duration || 25);
  const circ = 2 * Math.PI * 45;
  const dashOffset = circ * (1 - Math.min(1, Math.max(0, remaining / duration)));

  const activeBets = status?.my_active_bets || [];
  const myActiveAmt = (bt) => activeBets.filter((b) => b.bet_type === bt).reduce((s, b) => s + Number(b.amount || 0), 0);
  const cardsRevealed = flipState >= 2 && Boolean(last);

  const dragonSideButtons = [
    { type: 'dragon_big', title: 'Big (8-K)' },
    { type: 'dragon_small', title: 'Small (A-6)' },
    { type: 'dragon_red', title: 'Red ♥♦', red: true },
    { type: 'dragon_black', title: 'Black ♠♣' },
    { type: 'dragon_odd', title: 'Odd' },
    { type: 'dragon_even', title: 'Even' },
  ];

  const tigerSideButtons = [
    { type: 'tiger_big', title: 'Big (8-K)' },
    { type: 'tiger_small', title: 'Small (A-6)' },
    { type: 'tiger_red', title: 'Red ♥♦', red: true },
    { type: 'tiger_black', title: 'Black ♠♣' },
    { type: 'tiger_odd', title: 'Odd' },
    { type: 'tiger_even', title: 'Even' },
  ];

  const fmtCardBadge = (c) => (c ? `${c.rank}${SUIT_SYM[c.suit] || ''}` : '-');

  return (
    <div className="container-fluid dt-arena-container py-3">
      <style>{DRAGON_TIGER_CSS}</style>

      {/* Top Status Bar */}
      <div className="dt-topbar mb-3 d-flex align-items-center justify-content-between flex-wrap gap-2">
        <div className="d-flex align-items-center gap-3">
          <Link to="/" className="btn btn-sm btn-outline-light rounded-pill px-3">
            <i className="fa-solid fa-arrow-left me-1"></i> Lobby
          </Link>
          <div className="dt-round-pill">
            <i className="fa-solid fa-gamepad text-warning"></i>
            <span>Round:</span>
            <span className="fw-bold">{status?.round_id || '---'}</span>
          </div>
          <div className="dt-phase-banner">
            <span className={`spinner-grow spinner-grow-sm ${status?.is_locked ? 'text-danger' : 'text-success'}`} role="status"></span>
            <span>{status?.is_locked ? 'DEALING CARDS' : 'BETTING OPEN'}</span>
          </div>
          <RoundPlayersBadge gameKey="dragon_tiger" roundId={status?.round_id || ''} />
        </div>

        <div className="d-flex align-items-center gap-3">
          <div className="text-end">
            <div className="small text-muted" style={{ fontSize: '0.7rem' }}>WALLET BALANCE</div>
            <div className="fs-5 fw-bold font-monospace text-warning">₹{Number(balance || 0).toFixed(2)}</div>
          </div>
          {user ? (
            <Link to="/wallet/deposit" className="btn btn-sm btn-success rounded-pill px-3 fw-bold shadow-sm">
              <i className="fa-solid fa-plus-circle me-1"></i> Deposit
            </Link>
          ) : (
            <Link to="/login" className="btn btn-sm btn-warning text-dark rounded-pill px-3 fw-bold shadow-sm">
              Login
            </Link>
          )}
        </div>
      </div>

      {winToast ? (
        <div className="alert alert-success rounded-4 py-2 px-3 small mb-2 fw-bold text-center shadow">
          <i className="fa-solid fa-trophy text-warning me-2"></i>
          {winToast.message || `YOU WON ₹${Number(winToast.win_amount || 0).toFixed(2)}!`}
        </div>
      ) : null}

      {msg ? (
        <div className={`alert ${msg.type === 'success' ? 'alert-success' : 'alert-danger'} rounded-4 py-2 px-3 small mb-3 d-flex justify-content-between align-items-center`}>
          <span>{msg.text}</span>
          <button type="button" className="btn-close btn-sm" onClick={() => setMsg(null)}></button>
        </div>
      ) : null}

      {/* Velvet Gaming Table */}
      <div className="dt-felt-table">
        <div className="dt-dealer-stage">
          <div className="dt-timer-wrap">
            <svg className="dt-timer-svg" viewBox="0 0 100 100">
              <circle className="dt-timer-circle-bg" cx="50" cy="50" r="45"></circle>
              <circle
                className="dt-timer-circle-progress"
                cx="50"
                cy="50"
                r="45"
                style={{ strokeDasharray: circ, strokeDashoffset: dashOffset, stroke: remaining <= 5 ? '#ef4444' : '#f59e0b' }}
              ></circle>
            </svg>
            <div className="dt-timer-center-text">
              <div className="dt-timer-seconds">{remaining}</div>
              <div className="dt-timer-label">SEC</div>
            </div>
          </div>
        </div>

        {/* Battle Arena: Dragon vs Tiger */}
        <div className="dt-battle-arena">
          <div className={`dt-team-zone dt-zone-dragon ${cardsRevealed && last?.winner === 'dragon' ? 'winner-pulse' : ''}`}>
            <div className="dt-zone-header">
              <div className="dt-zone-title text-danger">
                <i className="fa-solid fa-dragon fs-4"></i>
                <span>DRAGON</span>
              </div>
              <span className="badge bg-danger rounded-pill px-2 py-1 font-monospace">
                {flipState >= 1 ? fmtCardBadge(last?.dragon_card) : '-'}
              </span>
            </div>
            <DTCard3D card={last?.dragon_card} sideLabel="DRAGON" iconClass="fa-dragon" flipped={flipState >= 1} />
          </div>

          <div className="dt-vs-badge-col">
            <div className="dt-vs-circle">VS</div>
          </div>

          <div className={`dt-team-zone dt-zone-tiger ${cardsRevealed && last?.winner === 'tiger' ? 'winner-pulse' : ''}`}>
            <div className="dt-zone-header">
              <div className="dt-zone-title text-primary">
                <i className="fa-solid fa-paw fs-4"></i>
                <span>TIGER</span>
              </div>
              <span className="badge bg-primary rounded-pill px-2 py-1 font-monospace">
                {flipState >= 2 ? fmtCardBadge(last?.tiger_card) : '-'}
              </span>
            </div>
            <DTCard3D card={last?.tiger_card} sideLabel="TIGER" iconClass="fa-paw" flipped={flipState >= 2} />
          </div>
        </div>

        {/* Main 4 Bet Boxes */}
        <div className="dt-bet-grid-main">
          {[
            { k: 'dragon', cls: 'dt-box-dragon', icon: 'fa-dragon text-danger', title: 'DRAGON', titleCls: 'text-white', odd: status?.odds?.main || 1.95 },
            { k: 'tie', cls: 'dt-box-tie', icon: 'fa-handshake text-success', title: 'TIE', titleCls: 'text-white', odd: status?.odds?.tie || 9 },
            { k: 'suited_tie', cls: 'dt-box-suited', icon: 'fa-crown text-warning', title: 'SUITED TIE', titleCls: 'text-warning', odd: status?.odds?.suited_tie || 50 },
            { k: 'tiger', cls: 'dt-box-tiger', icon: 'fa-paw text-primary', title: 'TIGER', titleCls: 'text-white', odd: status?.odds?.main || 1.95 },
          ].map((box) => {
            const amt = myActiveAmt(box.k);
            return (
              <div key={box.k} className={`dt-bet-box ${box.cls}`} onClick={() => placeBetOn(box.k)}>
                <i className={`fa-solid ${box.icon} fs-3 mb-1`}></i>
                <div className={`dt-bet-title ${box.titleCls}`}>{box.title}</div>
                <div className="dt-bet-odds">{box.odd}X</div>
                {amt > 0 ? <div className="badge bg-warning text-dark font-monospace mt-1">My Bet: ₹{amt.toFixed(0)}</div> : null}
              </div>
            );
          })}
        </div>

        {/* 12 Side Bets */}
        <div className="dt-side-bets-grid">
          <div>
            <div className="small fw-bold text-danger text-uppercase mb-2">
              <i className="fa-solid fa-dragon me-1"></i> Dragon Side Bets (1.95x)
            </div>
            <div className="dt-side-subgrid">
              {dragonSideButtons.map((b) => (
                <div key={b.type} className="dt-side-chip-btn" onClick={() => placeBetOn(b.type)}>
                  <span className={`dt-side-chip-title ${b.red ? 'text-danger' : ''}`}>{b.title}</span>
                  <span className="dt-side-chip-mult">1.95X</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="small fw-bold text-primary text-uppercase mb-2">
              <i className="fa-solid fa-paw me-1"></i> Tiger Side Bets (1.95x)
            </div>
            <div className="dt-side-subgrid">
              {tigerSideButtons.map((b) => (
                <div key={b.type} className="dt-side-chip-btn" onClick={() => placeBetOn(b.type)}>
                  <span className={`dt-side-chip-title ${b.red ? 'text-danger' : ''}`}>{b.title}</span>
                  <span className="dt-side-chip-mult">1.95X</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CHIP SELECTOR TRAY */}
        <div className="dt-chip-tray">
          <div className="d-flex align-items-center gap-2">
            <span className="small fw-bold text-light text-uppercase">CHIP (₹{minBet}–₹{maxBet}):</span>
            <div className="dt-chips-list">
              {[
                { val: 10, cls: 'chip-10', lbl: '₹10' },
                { val: 50, cls: 'chip-50', lbl: '₹50' },
                { val: 100, cls: 'chip-100', lbl: '₹100' },
                { val: 500, cls: 'chip-500', lbl: '₹500' },
                { val: 1000, cls: 'chip-1k', lbl: '₹1K' },
                { val: 5000, cls: 'chip-5k', lbl: '₹5K' },
              ].map((c) => (
                <div
                  key={c.val}
                  className={`dt-casino-chip ${c.cls} ${chip === c.val ? 'active' : ''}`}
                  onClick={() => {
                    playChipSound(true);
                    setChip(c.val);
                  }}
                >
                  {c.lbl}
                </div>
              ))}
            </div>
          </div>

          <div className="d-flex align-items-center gap-2">
            <div className="input-group input-group-sm" style={{ width: '140px' }}>
              <span className="input-group-text bg-dark border-secondary text-warning">₹</span>
              <input
                type="number"
                className="form-control bg-dark border-secondary text-white font-monospace"
                placeholder="Custom"
                min={minBet}
                max={maxBet}
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
              />
            </div>
            <button
              type="button"
              className="btn btn-sm btn-outline-warning rounded-pill px-3"
              onClick={() => {
                const v = Number(customInput);
                if (v >= minBet && v <= maxBet) setChip(v);
                else setMsg({ type: 'error', text: `Enter bet between ₹${minBet} and ₹${maxBet}` });
              }}
            >
              Set
            </button>
          </div>
        </div>
      </div>

      {/* 4 BOTTOM TABS */}
      <div className="dt-bottom-tabs-card">
        <ul className="nav nav-tabs dt-nav-tabs mb-3">
          <li className="nav-item">
            <button type="button" className={`nav-link ${activeTab === 'mybets' ? 'active' : ''}`} onClick={() => setActiveTab('mybets')}>
              <i className="fa-solid fa-clock-rotate-left me-1 text-warning"></i> My Bets
              <span className="badge bg-warning text-dark ms-1 rounded-pill">{myBets.length}</span>
            </button>
          </li>
          <li className="nav-item">
            <button type="button" className={`nav-link ${activeTab === 'bead' ? 'active' : ''}`} onClick={() => setActiveTab('bead')}>
              <i className="fa-solid fa-chart-simple me-1 text-info"></i> Bead Plate &amp; Trends
            </button>
          </li>
          <li className="nav-item">
            <button
              type="button"
              className={`nav-link ${activeTab === 'history' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('history');
                loadHistory();
              }}
            >
              <i className="fa-solid fa-list-ol me-1 text-primary"></i> Round History
            </button>
          </li>
          <li className="nav-item">
            <button type="button" className={`nav-link ${activeTab === 'rules' ? 'active' : ''}`} onClick={() => setActiveTab('rules')}>
              <i className="fa-solid fa-book me-1 text-success"></i> Rules &amp; Paytable
            </button>
          </li>
        </ul>

        {activeTab === 'mybets' ? (
          <div className="dt-table-card table-responsive">
            <table className="table dt-table mb-0">
              <thead>
                <tr>
                  <th>Round ID</th>
                  <th>Bet Type</th>
                  <th>Odds</th>
                  <th>Stake</th>
                  <th>Payout</th>
                  <th>Outcome</th>
                  <th>Status</th>
                  <th>Time (IST)</th>
                </tr>
              </thead>
              <tbody>
                {!user ? (
                  <tr>
                    <td colSpan={8} className="text-center py-4 text-secondary">
                      Please <Link to="/login" className="btn btn-sm btn-warning text-dark fw-bold rounded-pill px-3 ms-2">Login</Link>
                    </td>
                  </tr>
                ) : myBets.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-4 text-secondary">No bets placed yet.</td>
                  </tr>
                ) : (
                  myBets.map((b) => (
                    <tr key={b.id}>
                      <td className="font-monospace text-dark fw-bold">#{b.round_id}</td>
                      <td className="text-uppercase fw-bold">{String(b.bet_type).replace(/_/g, ' ')}</td>
                      <td className="font-monospace text-primary">{Number(b.odds || 0).toFixed(2)}x</td>
                      <td className="font-monospace fw-bold text-dark">₹{Number(b.bet_amount).toFixed(2)}</td>
                      <td className="font-monospace fw-bold text-success">{['won', 'refunded'].includes(b.status) ? `+₹${Number(b.win_amount).toFixed(2)}` : '₹0.00'}</td>
                      <td className="small text-muted">{b.status === 'refunded' ? '50% Tie Push' : '-'}</td>
                      <td>
                        <span className={`badge ${b.status === 'won' ? 'bg-success' : b.status === 'refunded' ? 'bg-info text-dark' : b.status === 'lost' ? 'bg-danger' : 'bg-warning text-dark'}`}>
                          {b.status === 'refunded' ? '50% Push' : b.status}
                        </span>
                      </td>
                      <td className="small text-muted">{fmtIst(b.created_at)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : activeTab === 'bead' ? (
          <div>
            <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
              <div className="d-flex align-items-center gap-2 font-monospace small">
                <span className="badge bg-danger">Dragon: {dragonPct}%</span>
                <span className="badge bg-primary">Tiger: {tigerPct}%</span>
                <span className="badge bg-success">Tie: {tiePct}%</span>
              </div>
              <div className="small text-muted font-monospace">Red (D) • Blue (T) • Green (X) • Gold (S)</div>
            </div>
            <div className="dt-bead-grid">
              {roadmap.map((r) => (
                <div
                  key={r.round_id}
                  title={`Round #${r.round_id} • ${r.winner}`}
                  className={`dt-bead-cell ${
                    r.winner === 'dragon' ? 'bead-dragon' : r.winner === 'tiger' ? 'bead-tiger' : r.winner === 'suited_tie' ? 'bead-suited' : 'bead-tie'
                  }`}
                >
                  {r.winner === 'dragon' ? 'D' : r.winner === 'tiger' ? 'T' : r.winner === 'suited_tie' ? 'S' : 'X'}
                </div>
              ))}
            </div>
          </div>
        ) : activeTab === 'history' ? (
          <div className="dt-table-card table-responsive">
            <table className="table dt-table mb-0">
              <thead>
                <tr>
                  <th>Round ID</th>
                  <th>Dragon Card</th>
                  <th>Tiger Card</th>
                  <th>Winner</th>
                  <th>Time (IST)</th>
                </tr>
              </thead>
              <tbody>
                {roundHistory.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-4 text-secondary">No completed rounds yet.</td>
                  </tr>
                ) : (
                  roundHistory.map((r) => (
                    <tr key={r.round_id}>
                      <td className="font-monospace fw-bold">#{r.round_id}</td>
                      <td className="font-monospace fw-bold text-danger">{fmtCardBadge(r.dragon_card)}</td>
                      <td className="font-monospace fw-bold text-primary">{fmtCardBadge(r.tiger_card)}</td>
                      <td>
                        <span className={`badge text-uppercase ${r.winner === 'dragon' ? 'bg-danger' : r.winner === 'tiger' ? 'bg-primary' : 'bg-success'}`}>
                          {r.winner?.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="small text-muted">{fmtIst(r.created_at)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="small text-dark" style={{ lineHeight: 1.7 }}>
            <p className="mb-1"><strong>Dragon / Tiger (1.95X):</strong> Highest card rank wins (K highest down to A lowest). On Tie/Suited Tie, 50% of main Dragon/Tiger stake is pushed back.</p>
            <p className="mb-1"><strong>Tie (9X):</strong> Paid when both cards have equal rank with different suits.</p>
            <p className="mb-1"><strong>Suited Tie (50X):</strong> Paid when both rank AND suit match identically.</p>
            <p className="mb-0"><strong>Side Bets (1.95X):</strong> Big (8–K), Small (A–6), Red/Black, Odd/Even per side (note: 7 is house card on Big/Small).</p>
          </div>
        )}
      </div>
    </div>
  );
}
