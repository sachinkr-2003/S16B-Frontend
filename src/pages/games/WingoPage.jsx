import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { GameMaintenanceBanner, RoundPlayersBadge, useGameActive } from '../../components/GameGuard';
import { useAuth } from '../../context/AuthContext';
import { WINGO_CSS } from '../../styles/wingoCss';
import { apiFetch } from '../../utils/api';
import { playBeep, playWinChime } from '../../utils/sound';

const MODES = [
  { key: '30s', label: 'Win Go 30s', sub: 'Rapid 30 Sec', icon: 'fa-stopwatch' },
  { key: '1m', label: 'Win Go 1Min', sub: 'Classic 1 Min', icon: 'fa-clock' },
  { key: '3m', label: 'Win Go 3Min', sub: 'Strategic 3 Min', icon: 'fa-regular fa-clock' },
  { key: '5m', label: 'Win Go 5Min', sub: 'Mega 5 Min', icon: 'fa-hourglass-half' },
];

const COMBOS = [
  { key: 'green_big', label: '🟢 Green + Big', mult: '4.5X', expected: 4.5, cls: 'combo-green-big' },
  { key: 'green_small', label: '🟢 Green + Small', mult: '4.5X', expected: 4.5, cls: 'combo-green-small' },
  { key: 'red_big', label: '🔴 Red + Big', mult: '4.5X', expected: 4.5, cls: 'combo-red-big' },
  { key: 'red_small', label: '🔴 Red + Small', mult: '4.5X', expected: 4.5, cls: 'combo-red-small' },
  { key: 'violet_big', label: '🟣 Violet + Big', mult: '9.0X', expected: 9.0, cls: 'combo-violet-big' },
  { key: 'violet_small', label: '🟣 Violet + Small', mult: '9.0X', expected: 9.0, cls: 'combo-violet-small' },
];

function getBallClass(num) {
  const n = Number(num);
  if (n === 0) return 'ball-dual-0';
  if (n === 5) return 'ball-dual-5';
  if ([2, 4, 6, 8].includes(n)) return 'ball-red';
  return 'ball-green';
}

export default function WingoPage() {
  const { user, balance, setBalance } = useAuth();
  const [gameType, setGameType] = useState('30s');
  const [status, setStatus] = useState(null);
  const [remaining, setRemaining] = useState(30);
  const [history, setHistory] = useState([]);
  const [myBets, setMyBets] = useState([]);
  const [activeTab, setActiveTab] = useState('history');
  const [lightMode, setLightMode] = useState(() => localStorage.getItem('wingo_theme') === 'light');
  const [soundOn, setSoundOn] = useState(true);

  const [betType, setBetType] = useState('color');
  const [betSelection, setBetSelection] = useState('green');
  const [selectionLabel, setSelectionLabel] = useState('Green');
  const [expectedMult, setExpectedMult] = useState(2.0);
  const [unitPrice, setUnitPrice] = useState(1);
  const [multiplier, setMultiplier] = useState(1);
  const [msg, setMsg] = useState(null);
  const [placing, setPlacing] = useState(false);
  const [showRulesModal, setShowRulesModal] = useState(false);
  const [showBetModal, setShowBetModal] = useState(false);
  const [winModal, setWinModal] = useState(null);
  const [inactiveMsg, setInactiveMsg] = useState('');
  const shownWinRoundRef = useRef('');
  const lastBeepSecRef = useRef(-1);
  const gameAllowed = useGameActive('wingo', Boolean(inactiveMsg));

  useEffect(() => {
    localStorage.setItem('wingo_theme', lightMode ? 'light' : 'dark');
    if (lightMode) {
      document.body.classList.add('wingo-light-mode');
      document.body.classList.remove('wingo-dark-mode');
    } else {
      document.body.classList.add('wingo-dark-mode');
      document.body.classList.remove('wingo-light-mode');
    }
    return () => {
      document.body.classList.remove('wingo-light-mode', 'wingo-dark-mode');
    };
  }, [lightMode]);

  const loadStatus = useCallback(async () => {
    const { ok, status: code, data } = await apiFetch(`/api/wingo/status?type=${gameType}`);
    if (code === 403 && data?.game_inactive) {
      setInactiveMsg(data.message || 'WinGo Color Game is currently paused.');
      return;
    }
    if (ok && data.success) {
      setInactiveMsg('');
      setStatus(data);
      setRemaining(data.remaining_seconds);
      if (user && typeof data.balance === 'number') setBalance(data.balance);
      if (data.latest_win && data.latest_win.period_id && shownWinRoundRef.current !== data.latest_win.period_id) {
        shownWinRoundRef.current = data.latest_win.period_id;
        setWinModal(data.latest_win);
        playWinChime(soundOn);
      }
    }
  }, [gameType, setBalance, soundOn, user]);

  const loadLists = useCallback(async () => {
    const [hRes, mRes] = await Promise.all([
      apiFetch(`/api/wingo/history?type=${gameType}`),
      user ? apiFetch(`/api/wingo/my-bets?type=${gameType}`) : Promise.resolve({ ok: false }),
    ]);
    if (hRes.ok && hRes.data.success) setHistory(hRes.data.data || []);
    if (mRes.ok && mRes.data.success) setMyBets(mRes.data.data || []);
  }, [gameType, user]);

  useEffect(() => {
    loadStatus();
    loadLists();
    const poll = setInterval(() => {
      loadStatus();
      loadLists();
    }, 2000);
    return () => clearInterval(poll);
  }, [loadLists, loadStatus]);

  useEffect(() => {
    const t = setInterval(() => {
      setRemaining((s) => {
        const next = Math.max(0, s - 1);
        if (next >= 1 && next <= 3 && lastBeepSecRef.current !== next) {
          lastBeepSecRef.current = next;
          playBeep(soundOn, 820, 0.08);
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [soundOn]);

  const isLockedNow = remaining <= 5 || status?.is_locked;

  const handleChoiceSelect = (type, selection, mult, labelText) => {
    if (isLockedNow) {
      setMsg({ type: 'error', text: 'Betting is locked in the last 5 seconds! Please wait for next period.' });
      return;
    }
    playBeep(soundOn, 650, 0.05);
    setBetType(type);
    setBetSelection(selection);
    setExpectedMult(mult);
    setSelectionLabel(labelText || selection);
    if (window.innerWidth < 992) setShowBetModal(true);
  };

  const randomPick = () => {
    const n = Math.floor(Math.random() * 10);
    handleChoiceSelect('number', String(n), 9.0, `Number ${n}`);
  };

  const handlePlaceBet = async () => {
    if (!user) {
      setMsg({ type: 'error', text: 'Please login first to place bets.' });
      return;
    }
    if (isLockedNow) {
      setMsg({ type: 'error', text: 'Betting is locked for this round.' });
      return;
    }
    const minBet = Number(status?.min_bet ?? 1);
    const maxBet = Number(status?.max_bet ?? 50000);
    const stake = Number(unitPrice) * Number(multiplier);
    if (!Number.isFinite(stake) || stake < minBet || stake > maxBet) {
      setMsg({ type: 'error', text: `Stake must be between ₹${minBet} and ₹${maxBet}.` });
      return;
    }
    setPlacing(true);
    setMsg(null);
    try {
      const { ok, data } = await apiFetch('/api/wingo/place-bet', {
        method: 'POST',
        body: JSON.stringify({
          game_type: gameType,
          bet_type: betType,
          bet_selection: betSelection,
          unit_price: unitPrice,
          multiplier,
        }),
      });
      setMsg({ type: ok && data.success ? 'success' : 'error', text: data.message });
      if (ok && data.success) {
        playWinChime(soundOn);
        setBalance(data.new_balance);
        setShowBetModal(false);
        loadLists();
      }
    } finally {
      setPlacing(false);
    }
  };

  const isLocked = remaining <= 5 || status?.is_locked;
  const mins = String(Math.floor(remaining / 60)).padStart(2, '0');
  const secs = String(remaining % 60).padStart(2, '0');
  const totalStake = Number(unitPrice) * Number(multiplier);

  const sample15 = history.slice(0, 15);
  const totalS = Math.max(1, sample15.length);
  const greenPct = Math.round((sample15.filter((h) => String(h.winning_color || '').toLowerCase().includes('green')).length / totalS) * 100);
  const redPct = Math.round((sample15.filter((h) => String(h.winning_color || '').toLowerCase().includes('red')).length / totalS) * 100);
  const violetPct = Math.round((sample15.filter((h) => String(h.winning_color || '').toLowerCase().includes('violet')).length / totalS) * 100);
  const bigPct = Math.round((sample15.filter((h) => String(h.winning_size || '').toLowerCase() === 'big').length / totalS) * 100);
  const smallPct = 100 - bigPct;

  if (!gameAllowed) {
    return <GameMaintenanceBanner gameName="WinGo Color Prediction" message={inactiveMsg} />;
  }

  return (
    <div className="container-xl py-2 py-md-3">
      <div className="wingo-container">
      <style>{WINGO_CSS}</style>

      {/* Top Navigation & Brand Strip */}
      <div className="wingo-topbar d-flex align-items-center justify-content-between flex-wrap gap-3">
        <div className="d-flex align-items-center gap-3">
          <Link to="/lottery" className="btn btn-outline-secondary btn-sm rounded-pill px-3 fw-bold">
            <i className="fa-solid fa-arrow-left me-1"></i> 2-Digit Lottery
          </Link>
          <div className="vr bg-secondary d-none d-sm-block" style={{ height: '24px' }}></div>
          <div className="d-flex align-items-center gap-2">
            <span className="badge bg-danger rounded-pill px-3 py-1 fw-bold">🔥 LIVE ARENA</span>
            <span className="fw-bold fs-5">WinGo Color Slot</span>
          </div>
        </div>

        <div className="d-flex align-items-center gap-2 flex-wrap">
          <RoundPlayersBadge gameKey={`wingo_${gameType}`} roundId={status?.period_id || ''} serverCount={status?.round_players_count} />
          <button
            type="button"
            className="btn btn-sm btn-theme-toggle rounded-pill px-3 py-1 fw-bold d-inline-flex align-items-center gap-2"
            onClick={() => setLightMode((m) => !m)}
            title="Switch Light/Dark Mode"
          >
            <i className={`fa-solid ${lightMode ? 'fa-moon' : 'fa-sun'}`}></i>
            <span>{lightMode ? 'Dark Mode' : 'Light Mode'}</span>
          </button>

          <button
            type="button"
            className="btn btn-sm btn-dark rounded-circle px-2 py-1"
            onClick={() => setSoundOn((s) => !s)}
            title="Toggle Sound FX"
          >
            <i className={`fa-solid ${soundOn ? 'fa-volume-high text-info' : 'fa-volume-xmark text-secondary'}`}></i>
          </button>

          <button
            type="button"
            onClick={() => setShowRulesModal(true)}
            className="btn btn-outline-info btn-sm rounded-pill px-3 fw-bold"
          >
            <i className="fa-solid fa-circle-question me-1"></i> Rules
          </button>
        </div>
      </div>

      {/* 4 Game Mode Switcher Navigation Tabs */}
      <div className="mode-tabs-grid">
        {MODES.map((m) => (
          <button
            key={m.key}
            type="button"
            onClick={() => {
              playBeep(soundOn, 520, 0.05);
              setGameType(m.key);
            }}
            className={`mode-tab-btn border-0 ${gameType === m.key ? 'active' : ''}`}
          >
            <i className={`fa-solid ${m.icon} fs-4`}></i>
            <span>{m.label}</span>
            <span className="mode-tab-subtitle">{m.sub}</span>
          </button>
        ))}
      </div>

      {msg ? (
        <div className={`alert ${msg.type === 'success' ? 'alert-success' : 'alert-danger'} rounded-4 py-2 px-3 small mb-3`}>
          {msg.text}
        </div>
      ) : null}

      {/* MAIN DESKTOP 2-COLUMN STUDIO LAYOUT */}
      <div className="row g-4">
        {/* LEFT COLUMN */}
        <div className="col-lg-8">
          <div className="timer-card">
            <div>
              <div className="d-flex align-items-center gap-2 mb-1 flex-wrap">
                <span className="badge bg-primary text-uppercase fw-bold px-3 py-2">Win Go {gameType}</span>
                <span className="period-badge">
                  <i className="fa-solid fa-hashtag text-info"></i>
                  <span>{status?.period_id || '---'}</span>
                  <button
                    type="button"
                    className="btn btn-link btn-sm text-info p-0 ms-1"
                    onClick={() => {
                      if (status?.period_id) {
                        navigator.clipboard?.writeText(status.period_id);
                        setMsg({ type: 'success', text: `Period #${status.period_id} copied!` });
                      }
                    }}
                    title="Copy Period ID"
                  >
                    <i className="fa-regular fa-copy"></i>
                  </button>
                </span>
              </div>

              <div className="small fw-bold mt-2" style={{ color: 'var(--wingo-text-muted)' }}>
                Recent Drawn Balls:
              </div>
              <div className="recent-balls-strip">
                {history.slice(0, 10).map((rh) => (
                  <span key={rh.period_id} className={`ball-mini ${getBallClass(rh.winning_number)}`} title={`Period ${rh.period_id}`}>
                    {rh.winning_number}
                  </span>
                ))}
              </div>
            </div>

            <div className="clock-container">
              <div className="clock-label">
                <i className="fa-solid fa-stopwatch me-1"></i> Time Remaining
              </div>
              <div className="clock-digits">
                <div className="digit-box">{mins}</div>
                <span className="clock-separator">:</span>
                <div className="digit-box">{secs}</div>
              </div>
            </div>
          </div>

          {/* Main Betting Board Container */}
          <div className="board-wrapper">
            <div className={`lock-overlay ${isLocked ? 'active' : ''}`}>
              <div className="lock-countdown-giant">{remaining}</div>
              <div className="lock-text">
                <i className="fa-solid fa-lock me-2 text-danger"></i> Round Locked
              </div>
              <div className="lock-subtext">Generating winning ball &amp; calculating payouts...</div>
            </div>

            <div className="d-flex align-items-center justify-content-between mb-3">
              <span className="fw-bold text-uppercase small" style={{ color: 'var(--wingo-text-muted)' }}>
                <i className="fa-solid fa-palette text-info me-1"></i> 1. Color Prediction
              </span>
              <span className="small" style={{ color: 'var(--wingo-text-muted)' }}>Win up to 4.5X</span>
            </div>

            <div className="colors-row">
              <button
                type="button"
                className="btn-color-bet btn-color-green"
                onClick={() => handleChoiceSelect('color', 'green', 2.0, 'Green')}
              >
                <span>
                  <i className="fa-solid fa-circle-check me-1"></i> Green
                </span>
                <span className="color-payout-tag">2X / 1.5X</span>
              </button>
              <button
                type="button"
                className="btn-color-bet btn-color-violet"
                onClick={() => handleChoiceSelect('color', 'violet', 4.5, 'Violet')}
              >
                <span>
                  <i className="fa-solid fa-gem me-1"></i> Violet
                </span>
                <span className="color-payout-tag">4.5X</span>
              </button>
              <button
                type="button"
                className="btn-color-bet btn-color-red"
                onClick={() => handleChoiceSelect('color', 'red', 2.0, 'Red')}
              >
                <span>
                  <i className="fa-solid fa-fire me-1"></i> Red
                </span>
                <span className="color-payout-tag">2X / 1.5X</span>
              </button>
            </div>

            <div className="big-small-row my-3">
              <button
                type="button"
                className="btn-big-small btn-big"
                onClick={() => handleChoiceSelect('size', 'big', 2.0, 'Big (5–9)')}
              >
                <span>
                  <i className="fa-solid fa-arrow-trend-up me-1"></i> Big (5–9)
                </span>
                <span className="color-payout-tag">2.0X</span>
              </button>
              <button
                type="button"
                className="btn-big-small btn-small"
                onClick={() => handleChoiceSelect('size', 'small', 2.0, 'Small (0–4)')}
              >
                <span>
                  <i className="fa-solid fa-arrow-trend-down me-1"></i> Small (0–4)
                </span>
                <span className="color-payout-tag">2.0X</span>
              </button>
            </div>

            <div className="d-flex align-items-center justify-content-between mb-3">
              <span className="fw-bold text-uppercase small" style={{ color: 'var(--wingo-text-muted)' }}>
                <i className="fa-solid fa-dice text-warning me-1"></i> 2. Number Prediction (0 - 9)
              </span>
              <span className="small text-warning fw-bold">9X Jackpot Multiplier</span>
            </div>

            <div className="numbers-grid">
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                <div key={n} className="num-ball-wrap">
                  <button
                    type="button"
                    className={`num-ball-btn ${getBallClass(n)}`}
                    onClick={() => handleChoiceSelect('number', String(n), 9.0, `Number ${n}`)}
                  >
                    {n}
                  </button>
                  <span className="ball-multiplier-tag">9X</span>
                </div>
              ))}
            </div>

            <div className="chips-row">
              <span className="multiplier-chip" onClick={randomPick}>
                <i className="fa-solid fa-shuffle me-1"></i> Random Pick
              </span>
              {[1, 5, 10, 20, 50, 100].map((m) => (
                <span
                  key={m}
                  className={`multiplier-chip ${multiplier === m ? 'active' : ''}`}
                  onClick={() => setMultiplier(m)}
                >
                  X{m}
                </span>
              ))}
            </div>

            <div className="d-flex align-items-center justify-content-between mb-3">
              <span className="fw-bold text-uppercase small" style={{ color: 'var(--wingo-text-muted)' }}>
                <i className="fa-solid fa-code-merge text-success me-1"></i> 3. Combination Prediction (Color + Size)
              </span>
              <span className="small text-success fw-bold">Up to 9X Jackpot</span>
            </div>

            <div className="combos-grid">
              {COMBOS.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  className={`btn-combo-card ${c.cls}`}
                  onClick={() => handleChoiceSelect('combination', c.key, c.expected, c.label)}
                >
                  <span className="fw-bold fs-6">{c.label}</span>
                  <span className="combo-badge">{c.mult}</span>
                </button>
              ))}
            </div>
          </div>

          {/* History, Trend Chart & My Bets Section */}
          <div className="sidebar-widget-card p-4">
            <div className="tabs-header-wrap">
              <button
                type="button"
                className={`record-tab-btn ${activeTab === 'history' ? 'active' : ''}`}
                onClick={() => setActiveTab('history')}
              >
                <i className="fa-solid fa-clock-rotate-left me-1"></i> Game History
              </button>
              <button
                type="button"
                className={`record-tab-btn ${activeTab === 'chart' ? 'active' : ''}`}
                onClick={() => setActiveTab('chart')}
              >
                <i className="fa-solid fa-chart-line me-1"></i> Trend Chart
              </button>
              <button
                type="button"
                className={`record-tab-btn ${activeTab === 'my' ? 'active' : ''}`}
                onClick={() => setActiveTab('my')}
              >
                <i className="fa-solid fa-user-check me-1"></i> My Bets
              </button>
            </div>

            {activeTab === 'history' && (
              <div className="table-responsive">
                <table className="table-dark-custom">
                  <thead>
                    <tr>
                      <th>Period ID</th>
                      <th className="text-center">Drawn Ball</th>
                      <th className="text-center">Big / Small</th>
                      <th className="text-center">Color Combination</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="text-center text-muted py-4">
                          No completed periods yet.
                        </td>
                      </tr>
                    ) : (
                      history.map((item) => {
                        const wc = String(item.winning_color || '').toLowerCase();
                        const sz = String(item.winning_size || 'SMALL').toUpperCase();
                        return (
                          <tr key={item.period_id}>
                            <td>
                              <span className="period-id-cell">{item.period_id}</span>
                            </td>
                            <td className="text-center">
                              <span className={`ball-mini ${getBallClass(item.winning_number)}`}>{item.winning_number}</span>
                            </td>
                            <td className="text-center">
                              <span className={`badge ${sz === 'BIG' ? 'bg-warning text-dark' : 'bg-primary'}`}>{sz}</span>
                            </td>
                            <td className="text-center">
                              {wc.includes('green') && <span className="badge bg-success me-1">Green</span>}
                              {wc.includes('violet') && <span className="badge me-1" style={{ background: '#8b5cf6', color: '#fff' }}>Violet</span>}
                              {wc.includes('red') && <span className="badge bg-danger">Red</span>}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'chart' && (
              <div className="table-responsive">
                <table className="table-dark-custom text-center">
                  <thead>
                    <tr>
                      <th style={{ width: '130px' }}>Period</th>
                      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
                        <th key={i}>{i}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {history.slice(0, 15).map((rh) => (
                      <tr key={rh.period_id}>
                        <td>
                          <span className="period-id-cell small">{String(rh.period_id).slice(-5)}</span>
                        </td>
                        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
                          <td key={i}>
                            {Number(rh.winning_number) === i ? (
                              <span className={`ball-mini ${getBallClass(i)}`} style={{ width: '26px', height: '26px', fontSize: '0.8rem' }}>
                                {i}
                              </span>
                            ) : (
                              <span className="opacity-50" style={{ color: 'var(--wingo-text-muted)' }}>
                                •
                              </span>
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'my' && (
              user ? (
                <div className="table-responsive">
                  <table className="table-dark-custom">
                    <thead>
                      <tr>
                        <th>Period</th>
                        <th>Selection</th>
                        <th className="text-center">Status</th>
                        <th className="text-end">Bet Amount</th>
                        <th className="text-end">Win Payout</th>
                      </tr>
                    </thead>
                    <tbody>
                      {myBets.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="text-center text-muted py-3">
                            No WinGo bets placed yet.
                          </td>
                        </tr>
                      ) : (
                        myBets.map((b) => (
                          <tr key={b.id}>
                            <td className="font-monospace small">{b.period_id}</td>
                            <td className="text-capitalize fw-bold">{b.bet_selection}</td>
                            <td className="text-center">
                              <span className={`badge ${b.status === 'won' ? 'bg-success' : b.status === 'lost' ? 'bg-danger' : 'bg-warning text-dark'}`}>
                                {b.status}
                              </span>
                            </td>
                            <td className="text-end font-monospace">₹{Number(b.amount).toFixed(2)}</td>
                            <td className="text-end font-monospace text-success fw-bold">
                              {b.status === 'won' ? `+₹${Number(b.win_amount).toFixed(2)}` : '₹0.00'}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="small mb-2" style={{ color: 'var(--wingo-text-muted)' }}>
                    Please login to view your WinGo bet history.
                  </p>
                  <Link to="/login" className="btn btn-outline-info btn-sm rounded-pill px-4">
                    Login Now
                  </Link>
                </div>
              )
            )}
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="col-lg-4">
          <div className="sidebar-widget-card p-4">
            <div className="wallet-hero-box mb-3">
              <div className="d-flex align-items-center justify-content-between mb-1">
                <span className="small text-uppercase fw-bold text-white opacity-90">Available Balance</span>
                <i className="fa-solid fa-wallet text-white"></i>
              </div>
              <div className="fs-2 fw-bold text-white font-monospace">₹{Number(balance || 0).toFixed(2)}</div>
              <div className="small text-white opacity-85 mt-1">Unified across all lottery &amp; color games</div>
            </div>

            <div className="d-grid gap-2 d-flex">
              <Link to="/wallet/deposit" className="btn btn-deposit-nav flex-fill justify-content-center py-2" style={{ fontSize: '0.95rem' }}>
                <i className="fa-solid fa-plus-circle me-1"></i> Deposit
              </Link>
              <Link to="/wallet/withdraw" className="btn btn-withdraw-nav flex-fill justify-content-center py-2" style={{ fontSize: '0.95rem' }}>
                <i className="fa-solid fa-arrow-up-from-bracket me-1"></i> Withdraw
              </Link>
            </div>
          </div>

          <div className="sidebar-widget-card p-4" id="desktopStakeConsole">
            <div className="d-flex align-items-center justify-content-between mb-3 border-bottom pb-2" style={{ borderColor: 'var(--wingo-border)' }}>
              <h5 className="fw-bold mb-0">
                <i className="fa-solid fa-ticket text-warning me-2"></i> Quick Stake Console
              </h5>
              <span className="badge bg-success">
                {selectionLabel} ({expectedMult}X)
              </span>
            </div>

            <div className="p-3 rounded-3 mb-3 d-flex align-items-center justify-content-between" style={{ background: 'var(--wingo-subcard-bg)', border: '1px solid var(--wingo-subcard-border)' }}>
              <div>
                <div className="small" style={{ color: 'var(--wingo-text-muted)' }}>Selected Bet</div>
                <div className="fw-bold fs-5 text-capitalize">{selectionLabel}</div>
              </div>
              <div className="text-end">
                <div className="small" style={{ color: 'var(--wingo-text-muted)' }}>Multiplier</div>
                <div className="fw-bold fs-5 text-warning font-monospace">{expectedMult.toFixed(1)}X</div>
              </div>
            </div>

            <div className="mb-3">
              <div className="small fw-bold mb-2" style={{ color: 'var(--wingo-text-muted)' }}>Contract Unit Price</div>
              <div className="d-flex gap-2">
                {[1, 10, 100, 1000].map((u) => (
                  <span key={u} className={`contract-pill ${unitPrice === u ? 'active' : ''}`} onClick={() => setUnitPrice(u)}>
                    ₹{u}
                  </span>
                ))}
              </div>
            </div>

            <div className="mb-3">
              <div className="small fw-bold mb-2" style={{ color: 'var(--wingo-text-muted)' }}>Quantity / Multiplier</div>
              <div className="d-flex align-items-center gap-3">
                <div className="qty-btn" onClick={() => setMultiplier((m) => Math.max(1, m - 1))}>
                  <i className="fa-solid fa-minus"></i>
                </div>
                <input
                  type="number"
                  className="form-control text-center fw-bold"
                  style={{ width: '100px', background: 'var(--wingo-subcard-bg)', color: 'var(--wingo-text)', border: '1px solid var(--wingo-subcard-border)' }}
                  value={multiplier}
                  min={1}
                  max={1000}
                  onChange={(e) => setMultiplier(Math.max(1, Number(e.target.value) || 1))}
                />
                <div className="qty-btn" onClick={() => setMultiplier((m) => Math.min(1000, m + 1))}>
                  <i className="fa-solid fa-plus"></i>
                </div>
              </div>
            </div>

            <div className="mb-3">
              <div className="d-flex gap-2 flex-wrap">
                {[1, 5, 10, 20, 50, 100].map((m) => (
                  <span key={m} className={`multiplier-chip ${multiplier === m ? 'active' : ''}`} onClick={() => setMultiplier(m)}>
                    X{m}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-3 rounded-3 mb-3" style={{ background: 'var(--wingo-subcard-bg)', border: '1px solid var(--wingo-subcard-border)' }}>
              <div className="d-flex justify-content-between align-items-center mb-1">
                <span className="small" style={{ color: 'var(--wingo-text-muted)' }}>Total Stake Amount:</span>
                <span className="fs-4 fw-bold text-success font-monospace">₹{totalStake.toFixed(2)}</span>
              </div>
              <div className="d-flex justify-content-between align-items-center">
                <span className="small" style={{ color: 'var(--wingo-text-muted)' }}>Estimated Return:</span>
                <span className="small fw-bold text-info font-monospace">₹{(totalStake * expectedMult).toFixed(2)}</span>
              </div>
            </div>

            <button
              type="button"
              disabled={placing || isLocked}
              className="btn btn-primary w-100 rounded-pill py-3 fw-bold fs-6 shadow"
              onClick={handlePlaceBet}
            >
              <i className="fa-solid fa-bolt me-1"></i> {placing ? 'Placing...' : 'Place Bet Now'}
            </button>
          </div>

          <div className="sidebar-widget-card p-4">
            <h6 className="fw-bold mb-3">
              <i className="fa-solid fa-chart-pie text-info me-2"></i> Recent 15 Rounds Analytics
            </h6>
            <div className="mb-3">
              <div className="d-flex justify-content-between small mb-1 font-monospace" style={{ color: 'var(--wingo-text-muted)' }}>
                <span className="text-success fw-bold">Green: {greenPct}%</span>
                <span style={{ color: '#8b5cf6' }} className="fw-bold">Violet: {violetPct}%</span>
                <span className="text-danger fw-bold">Red: {redPct}%</span>
              </div>
              <div className="stat-progress-bar">
                <div style={{ width: `${greenPct}%`, background: '#10b981' }}></div>
                <div style={{ width: `${violetPct}%`, background: '#8b5cf6' }}></div>
                <div style={{ width: `${redPct}%`, background: '#ef4444' }}></div>
              </div>
            </div>

            <div className="mb-3">
              <div className="d-flex justify-content-between small mb-1 font-monospace" style={{ color: 'var(--wingo-text-muted)' }}>
                <span className="text-warning fw-bold">Big: {bigPct}%</span>
                <span className="text-primary fw-bold">Small: {smallPct}%</span>
              </div>
              <div className="stat-progress-bar">
                <div style={{ width: `${bigPct}%`, background: '#f59e0b' }}></div>
                <div style={{ width: `${smallPct}%`, background: '#3b82f6' }}></div>
              </div>
            </div>
            <div className="small text-center mt-2" style={{ color: 'var(--wingo-text-muted)', fontSize: '0.72rem' }}>
              Stats update dynamically after every completed round.
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Bet Modal */}
      {showBetModal && (
        <div className="modal show d-block bet-modal-sheet" style={{ background: 'rgba(0,0,0,0.65)' }} onClick={() => setShowBetModal(false)}>
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content">
              <div className="modal-header border-0 pb-1">
                <div className="d-flex align-items-center gap-2">
                  <h5 className="modal-title fw-bold">Place Bet</h5>
                  <span className="badge bg-success">{selectionLabel}</span>
                </div>
                <button type="button" className="btn-close" onClick={() => setShowBetModal(false)}></button>
              </div>
              <div className="modal-body pt-1">
                <div className="mb-3">
                  <div className="small fw-bold mb-2">Contract Unit Price</div>
                  <div className="d-flex gap-2">
                    {[1, 10, 100, 1000].map((u) => (
                      <span key={u} className={`contract-pill ${unitPrice === u ? 'active' : ''}`} onClick={() => setUnitPrice(u)}>
                        ₹{u}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="mb-3">
                  <div className="small fw-bold mb-2">Multiplier</div>
                  <div className="d-flex align-items-center gap-3">
                    <div className="qty-btn" onClick={() => setMultiplier((m) => Math.max(1, m - 1))}>
                      <i className="fa-solid fa-minus"></i>
                    </div>
                    <input
                      type="number"
                      className="form-control text-center fw-bold"
                      style={{ width: '100px' }}
                      value={multiplier}
                      onChange={(e) => setMultiplier(Math.max(1, Number(e.target.value) || 1))}
                    />
                    <div className="qty-btn" onClick={() => setMultiplier((m) => Math.min(1000, m + 1))}>
                      <i className="fa-solid fa-plus"></i>
                    </div>
                  </div>
                </div>
                <div className="p-3 rounded-3 mb-3 d-flex justify-content-between align-items-center" style={{ background: 'var(--wingo-subcard-bg)' }}>
                  <div>
                    <div className="small">Total Stake</div>
                    <div className="fs-4 fw-bold text-success font-monospace">₹{totalStake.toFixed(2)}</div>
                  </div>
                  <div className="text-end">
                    <div className="small">Multiplier</div>
                    <div className="fw-bold text-info">{expectedMult.toFixed(1)}X</div>
                  </div>
                </div>
              </div>
              <div className="modal-footer border-0 pt-0">
                <button type="button" className="btn btn-secondary rounded-pill px-4" onClick={() => setShowBetModal(false)}>
                  Cancel
                </button>
                <button type="button" className="btn btn-primary rounded-pill px-5 fw-bold" disabled={placing || isLocked} onClick={handlePlaceBet}>
                  Confirm Bet
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Rules Modal */}
      {showRulesModal && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.65)' }} onClick={() => setShowRulesModal(false)}>
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content" style={{ background: 'var(--wingo-card)', color: 'var(--wingo-text)', border: '1px solid var(--wingo-border)' }}>
              <div className="modal-header" style={{ borderColor: 'var(--wingo-border)' }}>
                <h5 className="modal-title fw-bold">
                  <i className="fa-solid fa-book-open text-info me-2"></i> WinGo Game Rules
                </h5>
                <button type="button" className={`btn-close ${lightMode ? '' : 'btn-close-white'}`} onClick={() => setShowRulesModal(false)}></button>
              </div>
              <div className="modal-body small" style={{ color: 'var(--wingo-text-muted)' }}>
                <h6 className="fw-bold mb-2" style={{ color: 'var(--wingo-text)' }}>1. Game Cycle &amp; Locking</h6>
                <p>Available in 30 seconds, 1 minute, 3 minute and 5 minute modes. The last 5 seconds are locked for settlement.</p>
                <h6 className="fw-bold mb-2" style={{ color: 'var(--wingo-text)' }}>2. Color Payouts</h6>
                <ul>
                  <li><strong className="text-success">Green (1, 3, 7, 9):</strong> 2X payout. If 5 appears, pays 1.5X.</li>
                  <li><strong style={{ color: '#8b5cf6' }}>Violet (0, 5):</strong> 4.5X payout.</li>
                  <li><strong className="text-danger">Red (2, 4, 6, 8):</strong> 2X payout. If 0 appears, pays 1.5X.</li>
                </ul>
                <h6 className="fw-bold mb-2" style={{ color: 'var(--wingo-text)' }}>3. Number Payouts (0 - 9)</h6>
                <p>Pick the exact number correctly to win <strong>9X jackpot payout</strong>!</p>
                <h6 className="fw-bold mb-2" style={{ color: 'var(--wingo-text)' }}>4. Color + Size Combination Payouts</h6>
                <ul className="mb-0">
                  <li><strong>Green+Big / Green+Small / Red+Big / Red+Small:</strong> 4.5X payout.</li>
                  <li><strong>Violet+Big / Violet+Small:</strong> 9.0X high payout!</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* #resultModal Win Celebration Popup */}
      {winModal && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.72)' }} onClick={() => setWinModal(null)}>
          <div className="modal-dialog modal-dialog-centered modal-sm" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content text-center border-0 rounded-4 overflow-hidden shadow-lg" style={{ background: 'linear-gradient(135deg, #064e3b 0%, #0f172a 100%)', color: '#fff' }}>
              <div className="modal-body p-4">
                <div className="display-4 text-warning mb-2">
                  <i className="fa-solid fa-trophy"></i>
                </div>
                <h5 className="fw-bold text-white mb-1">Congratulations!</h5>
                <div className="small text-white-50 mb-3">Period #{winModal.period_id}</div>
                <div className="p-3 rounded-3 mb-3" style={{ background: 'rgba(16, 185, 129, 0.2)', border: '1px solid rgba(16, 185, 129, 0.45)' }}>
                  <div className="small text-success fw-bold text-uppercase">Net Win Credited</div>
                  <div className="fs-2 fw-bold text-warning font-monospace">+₹{Number(winModal.win_amount || 0).toFixed(2)}</div>
                </div>
                <button type="button" className="btn btn-warning text-dark rounded-pill px-4 fw-bold" onClick={() => setWinModal(null)}>
                  Awesome!
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
