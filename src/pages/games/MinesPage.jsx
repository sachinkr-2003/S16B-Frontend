import { useCallback, useEffect, useRef, useState } from 'react';
import { GameMaintenanceBanner, RoundPlayersBadge, useGameActive } from '../../components/GameGuard';
import { useAuth } from '../../context/AuthContext';
import { MINES_CSS } from '../../styles/minesCss';
import { apiFetch } from '../../utils/api';
import { playBeep, playCashoutSound, playCrashSound } from '../../utils/sound';

const MINE_CHIPS = [3, 5, 8, 10, 15, 20, 24];

function CoinSvg({ size = 22 }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size}>
      <defs>
        <radialGradient id="coinGoldGrad" cx="35%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="55%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#b45309" />
        </radialGradient>
      </defs>
      <ellipse cx="50" cy="53" rx="42" ry="42" fill="#78350f" />
      <circle cx="50" cy="48" r="42" fill="url(#coinGoldGrad)" />
      <circle cx="50" cy="48" r="35" fill="#fef08a" opacity="0.5" />
      <circle cx="50" cy="48" r="32" fill="url(#coinGoldGrad)" />
      <polygon points="50,28 50,48 44,42" fill="#ffffff" />
      <polygon points="50,28 50,48 56,42" fill="#ca8a04" />
      <polygon points="69,42 50,48 56,42" fill="#ffffff" />
      <polygon points="69,42 50,48 62,54" fill="#ca8a04" />
      <polygon points="62,67 50,48 62,54" fill="#ffffff" />
      <polygon points="62,67 50,48 50,56" fill="#ca8a04" />
      <polygon points="38,67 50,48 50,56" fill="#ffffff" />
      <polygon points="38,67 50,48 38,54" fill="#ca8a04" />
      <polygon points="31,42 50,48 38,54" fill="#ffffff" />
      <polygon points="31,42 50,48 44,42" fill="#ca8a04" />
    </svg>
  );
}

function BombSvg({ size = 20 }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size}>
      <defs>
        <radialGradient id="bombBodyGrad" cx="35%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#93c5fd" />
          <stop offset="55%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#1e3a8a" />
        </radialGradient>
      </defs>
      <path d="M 50 28 Q 62 18 68 12" fill="none" stroke="#e2e8f0" strokeWidth="4" strokeLinecap="round" />
      <circle cx="68" cy="12" r="5" fill="#f43f5e" />
      <rect x="44" y="24" width="12" height="6" rx="2" fill="#475569" />
      <circle cx="50" cy="56" r="36" fill="url(#bombBodyGrad)" />
      <ellipse cx="38" cy="44" rx="8" ry="5" fill="#ffffff" opacity="0.65" />
    </svg>
  );
}

export default function MinesPage() {
  const { user, balance, setBalance } = useAuth();
  const [game, setGame] = useState(null);
  const [ladder, setLadder] = useState([]);
  const [history, setHistory] = useState([]);
  const [minBet, setMinBet] = useState(1);
  const [maxBet, setMaxBet] = useState(25000);
  const [amount, setAmount] = useState(50);
  const [amountInput, setAmountInput] = useState('50');
  const [minesCount, setMinesCount] = useState(3);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const [soundOn, setSoundOn] = useState(() => localStorage.getItem('mines_sound') !== 'false');
  const [popup, setPopup] = useState(null); // 'bet' | 'mines' | null
  const [activeTab, setActiveTab] = useState('history');
  const [showWinOverlay, setShowWinOverlay] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [explodedState, setExplodedState] = useState(false);
  const [inactiveMsg, setInactiveMsg] = useState('');

  const ladderStripRef = useRef(null);
  const winOverlayTimerRef = useRef(null);
  const gameAllowed = useGameActive('mines', Boolean(inactiveMsg));

  const setBetAmount = (val) => {
    setAmount(val);
    setAmountInput(String(val));
  };

  useEffect(() => {
    localStorage.setItem('mines_sound', String(soundOn));
  }, [soundOn]);

  const triggerWinPopup = () => {
    setShowWinOverlay(true);
    if (winOverlayTimerRef.current) clearTimeout(winOverlayTimerRef.current);
    winOverlayTimerRef.current = setTimeout(() => setShowWinOverlay(false), 2800);
  };

  const loadStatus = useCallback(async () => {
    const [sRes, hRes] = await Promise.all([
      apiFetch('/api/mines/status'),
      user ? apiFetch('/api/mines/history') : Promise.resolve({ ok: false }),
    ]);
    if (sRes.status === 403 && sRes.data?.game_inactive) {
      setInactiveMsg(sRes.data.message || 'Mines 5x5 is currently paused.');
      return;
    }
    if (sRes.ok && sRes.data.success) {
      setInactiveMsg('');
      if (sRes.data.min_bet) setMinBet(Number(sRes.data.min_bet));
      if (sRes.data.max_bet) setMaxBet(Number(sRes.data.max_bet));
      setGame(sRes.data.active_game);
      if (sRes.data.active_game?.mines_count) setMinesCount(sRes.data.active_game.mines_count);
      if (user && typeof sRes.data.balance === 'number') setBalance(sRes.data.balance);
    }
    if (hRes.ok && hRes.data.success) setHistory(hRes.data.history || []);
  }, [setBalance, user]);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  useEffect(() => {
    apiFetch(`/api/mines/ladder?mines=${minesCount}`).then(({ ok, data }) => {
      if (ok && data.success) setLadder(data.ladder || []);
    });
  }, [minesCount]);

  // Smooth auto-scroll multiplier ladder to current step
  useEffect(() => {
    const container = ladderStripRef.current;
    if (!container) return;
    const target = container.querySelector('.ladder-pill.current, .ladder-pill.next');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }, [game?.current_step, ladder]);

  const handleStart = async () => {
    if (!user) {
      setMsg({ type: 'error', text: 'Please login first.' });
      return;
    }
    const stake = Number(amount);
    if (!Number.isFinite(stake) || stake < minBet || stake > maxBet) {
      setMsg({ type: 'error', text: `Bet amount must be between ₹${minBet} and ₹${maxBet}.` });
      return;
    }
    setPopup(null);
    setBusy(true);
    setMsg(null);
    setShowWinOverlay(false);
    setExplodedState(false);
    try {
      const { ok, data } = await apiFetch('/api/mines/start', {
        method: 'POST',
        body: JSON.stringify({ amount: stake, mines_count: Number(minesCount) }),
      });
      if (ok && data.success) {
        playBeep(soundOn, 700, 0.08);
        setBalance(data.new_balance);
        setGame(data.game);
      } else {
        setMsg({ type: 'error', text: data.message });
      }
    } finally {
      setBusy(false);
    }
  };

  const handleReveal = async (tileIndex) => {
    if (!game || game.status !== 'active' || busy) return;
    if ((game.opened_tiles || []).includes(tileIndex)) return;
    setBusy(true);
    try {
      const { ok, data } = await apiFetch('/api/mines/reveal', {
        method: 'POST',
        body: JSON.stringify({ tile_index: tileIndex }),
      });
      if (ok && data.success) {
        setGame(data.game);
        if (data.hit_mine) {
          playCrashSound(soundOn);
          setShaking(true);
          setExplodedState(true);
          setTimeout(() => setShaking(false), 500);
          setTimeout(() => setExplodedState(false), 1800);
          setMsg({ type: 'error', text: 'BOOM! Hit a hidden mine.' });
          loadStatus();
        } else if (data.status === 'cashed_out') {
          playCashoutSound(soundOn);
          setBalance(data.new_balance);
          triggerWinPopup();
          setMsg({ type: 'success', text: data.message });
          loadStatus();
        } else {
          playBeep(soundOn, 620 + (data.step || 1) * 65, 0.09);
        }
      } else {
        setMsg({ type: 'error', text: data.message || 'Tile reveal failed.' });
      }
    } finally {
      setBusy(false);
    }
  };

  const handleRandomPick = () => {
    if (!game || game.status !== 'active') return;
    const closed = Array.from({ length: 25 }, (_, i) => i).filter((i) => !(game.opened_tiles || []).includes(i));
    if (closed.length) {
      handleReveal(closed[Math.floor(Math.random() * closed.length)]);
    }
  };

  const handleCashout = async () => {
    if (!game || game.status !== 'active' || busy) return;
    setBusy(true);
    try {
      const { ok, data } = await apiFetch('/api/mines/cashout', { method: 'POST' });
      if (ok && data.success) {
        playCashoutSound(soundOn);
        setBalance(data.new_balance);
        setGame(data.game);
        triggerWinPopup();
        setMsg({ type: 'success', text: data.message });
        loadStatus();
      } else {
        setMsg({ type: 'error', text: data.message });
      }
    } finally {
      setBusy(false);
    }
  };

  if (!gameAllowed) {
    return <GameMaintenanceBanner gameName="Mines 5x5 Arcade" message={inactiveMsg} />;
  }

  const isActive = game?.status === 'active';
  const isLost = game?.status === 'lost' || game?.status === 'exploded';
  const isCashed = game?.status === 'cashed_out';
  const opened = game?.opened_tiles || [];
  const mines = game?.mine_positions || [];
  const totalPlayed = history.length;
  const totalWon = history.filter((h) => h.status === 'cashed_out').reduce((s, h) => s + Number(h.win_amount || 0), 0);
  const maxMult = history.reduce((m, h) => Math.max(m, Number(h.multiplier || 1)), 1);

  return (
    <div className="container-xl py-3">
      <style>{MINES_CSS}</style>

      <div className="mines-page-container">
        <div className="row g-4 justify-content-center align-items-start">
          {/* LEFT COLUMN: Mines Game Cabinet */}
          <div className="col-12 col-lg-6 col-xl-5 d-flex justify-content-center">
            <div className={`mines-cabinet ${shaking ? 'shake-board' : ''}`} id="minesCabinet">
              {showWinOverlay && isCashed ? (
                <div className="win-overlay-popup show">
                  <div className="small text-uppercase fw-bold text-white-50">YOU CASHED OUT</div>
                  <div className="display-6 fw-bold font-monospace text-white my-1">
                    +₹{Number(game.win_amount || 0).toFixed(2)}
                  </div>
                  <div className="badge bg-dark text-warning fs-6">{Number(game.current_multiplier || 1).toFixed(2)}x</div>
                </div>
              ) : null}

              <div className="mines-header">
                <div className="d-flex align-items-center justify-content-between gap-2 mb-1">
                  <span className="badge bg-dark border border-secondary text-secondary small">
                    <i className="fa-solid fa-shield-halved text-success me-1"></i> Provably Fair
                  </span>
                  <RoundPlayersBadge gameKey="mines" roundId={game?.id || ''} />
                  <button type="button" className="btn btn-sm text-secondary p-0" onClick={() => setSoundOn((s) => !s)} title="Sound On/Off">
                    <i className={`fa-solid fs-5 ${soundOn ? 'fa-volume-high text-warning' : 'fa-volume-xmark text-secondary'}`}></i>
                  </button>
                </div>
                <div className="mines-logo-text">MINES</div>
              </div>

              <div className="counters-bar">
                <div className="counter-pill coins" title="Safe Gold Coins">
                  <span className="pill-icon-coin">
                    <CoinSvg size={22} />
                  </span>
                  <span>{25 - minesCount}</span>
                </div>
                <div className="counter-pill mines" title="Hidden Mines">
                  <span className="pill-icon-bomb">
                    <BombSvg size={20} />
                  </span>
                  <span>{minesCount}</span>
                </div>
              </div>

              {/* Multiplier Step Ladder Strip */}
              <div className="ladder-strip-container">
                <div className="ladder-strip" ref={ladderStripRef}>
                  {ladder.map((item) => {
                    const step = game?.current_step || 0;
                    const cls =
                      item.step < step
                        ? 'passed'
                        : item.step === step && step > 0
                        ? 'current'
                        : item.step === step + 1
                        ? 'next'
                        : '';
                    return (
                      <div key={item.step} className={`ladder-pill ${cls}`}>
                        {Number(item.multiplier).toFixed(2)}x
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 5x5 MINES INTERACTIVE BOARD */}
              <div className="mines-grid">
                {Array.from({ length: 25 }, (_, i) => {
                  const isOpen = opened.includes(i);
                  const isMine = mines.includes(i);
                  const revealedEnd = Boolean(game && game.status !== 'active');
                  const isRevealed = isOpen || revealedEnd;
                  const dimmed = revealedEnd && !isOpen;
                  const backCls = isMine ? 'is-bomb' : 'is-coin';
                  return (
                    <div
                      key={i}
                      className={`mine-tile ${isRevealed ? 'revealed' : ''} ${!isActive && !isRevealed ? 'disabled' : ''}`}
                      onClick={() => handleReveal(i)}
                    >
                      <div className="tile-face tile-front"></div>
                      <div className={`tile-face tile-back ${backCls} ${dimmed ? 'is-dimmed' : ''}`}>
                        {isRevealed ? isMine ? <BombSvg size={32} /> : <CoinSvg size={32} /> : null}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* HUD Status Bar */}
              <div className="hud-status-bar">
                <div>
                  <span className="hud-label">Balance:</span>
                  <span className="hud-value text-info ms-1">₹{Number(balance || 0).toFixed(2)}</span>
                </div>
                <div>
                  <span className="hud-label">{isCashed ? 'PROFIT:' : isLost ? 'LOST:' : 'WIN:'}</span>
                  <span className={`hud-value ms-1 ${isLost ? 'text-danger' : 'text-warning'}`}>
                    {isLost
                      ? `-₹${Number(game?.bet_amount || 0).toFixed(2)}`
                      : `₹${Number(game?.win_amount || 0).toFixed(2)}`}
                  </span>
                </div>
              </div>

              {msg ? (
                <div className={`alert ${msg.type === 'success' ? 'alert-success' : 'alert-danger'} py-1 px-2 small mb-2 text-center`}>
                  {msg.text}
                </div>
              ) : null}

              {/* Controls Deck */}
              <div className="controls-deck position-relative">
                <button
                  type="button"
                  disabled={isActive}
                  className="btn-deck-trigger"
                  onClick={() => setPopup((p) => (p === 'bet' ? null : 'bet'))}
                >
                  <span className="trigger-sub">Bet</span>
                  <span className="trigger-val">₹{amount}</span>
                </button>

                <button
                  type="button"
                  disabled={isActive}
                  className="btn-deck-trigger"
                  onClick={() => setPopup((p) => (p === 'mines' ? null : 'mines'))}
                >
                  <span className="trigger-sub">Mines</span>
                  <span className="trigger-val">{minesCount}</span>
                </button>

                {isActive ? (
                  <button
                    type="button"
                    disabled={busy || (game?.current_step || 0) === 0}
                    className="btn-main-action btn-cashout flex-fill"
                    onClick={handleCashout}
                  >
                    <i className="fa-solid fa-sack-dollar"></i>
                    <span>CASHOUT ₹{Number(game?.win_amount || 0).toFixed(2)}</span>
                  </button>
                ) : explodedState ? (
                  <button type="button" disabled className="btn-main-action btn-danger bg-danger text-white flex-fill">
                    <i className="fa-solid fa-bomb me-1"></i>
                    <span>EXPLODED!</span>
                  </button>
                ) : (
                  <button type="button" disabled={busy} className="btn-main-action btn-start flex-fill" onClick={handleStart}>
                    <i className="fa-solid fa-play"></i>
                    <span>START BET</span>
                  </button>
                )}

                <button
                  type="button"
                  className="btn-icon-square"
                  onClick={handleRandomPick}
                  title="Pick Random Tile"
                  disabled={!isActive}
                >
                  <i className="fa-solid fa-shuffle"></i>
                </button>

                {popup === 'bet' && !isActive && (
                  <div className="mn-picker-popup show">
                    <div className="d-flex align-items-center justify-content-between mb-2">
                      <span className="fw-bold text-light small text-uppercase">Select Bet Amount</span>
                      <button type="button" className="btn btn-sm text-secondary p-0" onClick={() => setPopup(null)}>
                        &times;
                      </button>
                    </div>
                    <div className="input-group input-group-sm mb-3">
                      <span className="input-group-text bg-dark border-secondary text-warning">₹</span>
                      <input
                        type="number"
                        className="form-control bg-dark border-secondary text-light font-monospace fw-bold"
                        value={amountInput}
                        min={minBet}
                        max={maxBet}
                        onChange={(e) => {
                          setAmountInput(e.target.value);
                          const v = Number(e.target.value);
                          if (Number.isFinite(v)) setAmount(v);
                        }}
                        onBlur={() => {
                          const v = Math.max(minBet, Math.min(maxBet, Number(amountInput) || minBet));
                          setBetAmount(v);
                        }}
                      />
                    </div>
                    <div className="d-grid gap-1 mb-2" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
                      {[10, 50, 100, 500].map((v) => (
                        <button key={v} type="button" className={`chip-btn ${amount === v ? 'active' : ''}`} onClick={() => setBetAmount(v)}>
                          {v}
                        </button>
                      ))}
                    </div>
                    <div className="d-flex gap-1">
                      <button type="button" className="chip-btn flex-fill" onClick={() => setBetAmount(Math.min(maxBet, Math.max(minBet, (Number(amount) || minBet) * 2)))}>
                        2X
                      </button>
                      <button type="button" className="chip-btn flex-fill" onClick={() => setBetAmount(Math.max(minBet, Math.floor((Number(amount) || minBet) / 2)))}>
                        1/2
                      </button>
                      <button type="button" className="chip-btn flex-fill" onClick={() => setBetAmount(Math.min(maxBet, 1000))}>
                        1,000
                      </button>
                      <button type="button" className="chip-btn flex-fill" onClick={() => setPopup(null)}>
                        DONE
                      </button>
                    </div>
                  </div>
                )}

                {popup === 'mines' && !isActive && (
                  <div className="mn-picker-popup show">
                    <div className="d-flex align-items-center justify-content-between mb-2">
                      <span className="fw-bold text-light small text-uppercase">Select Number of Mines</span>
                      <button type="button" className="btn btn-sm text-secondary p-0" onClick={() => setPopup(null)}>
                        &times;
                      </button>
                    </div>
                    <div className="d-grid gap-1 mb-2" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
                      {MINE_CHIPS.map((m) => (
                        <button
                          key={m}
                          type="button"
                          className={`chip-btn ${minesCount === m ? 'active' : ''}`}
                          onClick={() => setMinesCount(m)}
                        >
                          <i className="fa-solid fa-bomb text-danger me-1"></i>
                          {m}
                        </button>
                      ))}
                    </div>
                    <button type="button" className="btn btn-sm btn-primary w-100 fw-bold mt-1" onClick={() => setPopup(null)}>
                      APPLY MINES
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: History & Rules Card */}
          <div className="col-12 col-lg-6 col-xl-7">
            <div className="info-card mt-0">
              <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3 pb-2 border-bottom border-secondary border-opacity-25">
                <ul className="nav nav-pills nav-tabs-mn p-1 bg-dark bg-opacity-75 rounded-pill border border-secondary border-opacity-50">
                  <li className="nav-item">
                    <button type="button" className={`nav-link ${activeTab === 'history' ? 'active' : ''}`} onClick={() => setActiveTab('history')}>
                      <i className="fa-solid fa-clock-rotate-left me-1"></i> My Bets History
                    </button>
                  </li>
                  <li className="nav-item">
                    <button type="button" className={`nav-link ${activeTab === 'rules' ? 'active' : ''}`} onClick={() => setActiveTab('rules')}>
                      <i className="fa-solid fa-book-open me-1"></i> Rules &amp; Fair
                    </button>
                  </li>
                </ul>
                <button type="button" className="btn btn-sm btn-outline-secondary rounded-pill px-3" onClick={loadStatus} title="Refresh History">
                  <i className="fa-solid fa-rotate me-1"></i> Refresh
                </button>
              </div>

              {activeTab === 'history' ? (
                <>
                  <div className="row g-2 mb-3">
                    <div className="col-4">
                      <div className="p-2 rounded-3 text-center" style={{ background: 'rgba(15, 23, 42, 0.6)', border: '1px solid rgba(255,255,255,0.07)' }}>
                        <div className="text-secondary small" style={{ fontSize: '0.72rem' }}>GAMES PLAYED</div>
                        <div className="fw-bold text-light font-monospace">{totalPlayed}</div>
                      </div>
                    </div>
                    <div className="col-4">
                      <div className="p-2 rounded-3 text-center" style={{ background: 'rgba(15, 23, 42, 0.6)', border: '1px solid rgba(255,255,255,0.07)' }}>
                        <div className="text-secondary small" style={{ fontSize: '0.72rem' }}>TOTAL WON</div>
                        <div className="fw-bold text-success font-monospace">₹{totalWon.toFixed(2)}</div>
                      </div>
                    </div>
                    <div className="col-4">
                      <div className="p-2 rounded-3 text-center" style={{ background: 'rgba(15, 23, 42, 0.6)', border: '1px solid rgba(255,255,255,0.07)' }}>
                        <div className="text-secondary small" style={{ fontSize: '0.72rem' }}>BEST MULTIPLIER</div>
                        <div className="fw-bold text-warning font-monospace">{maxMult.toFixed(2)}x</div>
                      </div>
                    </div>
                  </div>

                  <div className="table-responsive rounded-3" style={{ maxHeight: '520px', overflowY: 'auto' }}>
                    <table className="table table-dark table-hover table-sm align-middle mb-0" style={{ fontSize: '0.85rem' }}>
                      <thead className="sticky-top" style={{ background: '#090f20', zIndex: 2 }}>
                        <tr className="text-secondary text-uppercase small" style={{ letterSpacing: '0.5px' }}>
                          <th>Game ID</th>
                          <th>Mines</th>
                          <th>Bet</th>
                          <th>Multiplier</th>
                          <th className="text-end">Payout</th>
                        </tr>
                      </thead>
                      <tbody>
                        {history.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="text-center text-secondary py-4">No Mines games played yet.</td>
                          </tr>
                        ) : (
                          history.map((rg) => (
                            <tr key={rg.game_id}>
                              <td className="font-monospace text-secondary small">{String(rg.game_id).slice(-6)}</td>
                              <td><span className="badge bg-secondary">{rg.mines_count} 💣</span></td>
                              <td className="font-monospace text-warning">₹{Number(rg.bet_amount).toFixed(2)}</td>
                              <td className={`font-monospace fw-bold ${rg.status === 'cashed_out' ? 'text-success' : 'text-danger'}`}>
                                {Number(rg.multiplier || 1).toFixed(2)}x
                              </td>
                              <td className={`text-end font-monospace ${rg.status === 'cashed_out' ? 'text-success fw-bold' : 'text-secondary'}`}>
                                {rg.status === 'cashed_out' ? `+₹${Number(rg.win_amount).toFixed(2)}` : '₹0.00'}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </>
              ) : (
                <div className="d-flex flex-column gap-3 text-secondary small">
                  <div className="p-3 rounded-3" style={{ background: 'rgba(15, 23, 42, 0.6)', border: '1px solid rgba(255,255,255,0.07)' }}>
                    <div className="fw-bold text-light mb-1 d-flex align-items-center gap-2">
                      <i className="fa-solid fa-gamepad text-primary"></i>
                      <span>How to Play &amp; Objective</span>
                    </div>
                    <p className="mb-0">
                      Select your bet amount (₹{minBet} to ₹{maxBet}) and number of hidden mines (3 to 24). Click <strong>START BET</strong>, then tap any tile on the 5x5 grid to uncover safe Gold Coins.
                    </p>
                  </div>
                  <div className="p-3 rounded-3" style={{ background: 'rgba(15, 23, 42, 0.6)', border: '1px solid rgba(255,255,255,0.07)' }}>
                    <div className="fw-bold text-light mb-1 d-flex align-items-center gap-2">
                      <i className="fa-solid fa-sack-dollar text-success"></i>
                      <span>Cashout Anytime &amp; Dynamic Multipliers</span>
                    </div>
                    <p className="mb-0">
                      Every safe coin revealed increases your multiplier ladder. Click <strong>CASHOUT</strong> at any step to bank your winnings immediately!
                    </p>
                  </div>
                  <div className="p-3 rounded-3" style={{ background: 'rgba(15, 23, 42, 0.6)', border: '1px solid rgba(255,255,255,0.07)' }}>
                    <div className="fw-bold text-light mb-1 d-flex align-items-center gap-2">
                      <i className="fa-solid fa-shield-halved text-info"></i>
                      <span>100% Cryptographic Provably Fair</span>
                    </div>
                    <p className="mb-0">
                      Mine locations are committed server-side at game start and revealed immediately after the round ends so every outcome is transparent and verifiable.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
