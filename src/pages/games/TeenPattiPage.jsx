import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { GameMaintenanceBanner, RoundPlayersBadge, useGameActive } from '../../components/GameGuard';
import { useAuth } from '../../context/AuthContext';
import { TEEN_PATTI_CSS } from '../../styles/teenPattiCss';
import { apiFetch } from '../../utils/api';
import {
  playBeep,
  playCardFlipSound,
  playChipSound,
  playDealSound,
  playWinChime,
} from '../../utils/sound';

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

function Card3D({ card, revealed }) {
  const sym = card ? SUIT_SYM[card.suit] || card.suit || '♠' : '♠';
  const isRed = card && (card.suit === 'H' || card.suit === 'D');
  const rank = card?.rank || 'A';

  return (
    <div className={`tp-card-3d ${revealed ? 'flipped' : ''}`}>
      <div className="tp-card-face tp-card-back">
        <i className="fa-solid fa-crown tp-card-back-icon"></i>
      </div>
      <div className={`tp-card-face tp-card-front ${isRed ? 'card-red' : 'card-black'}`}>
        <div className="tp-card-corner-top">
          <span className="r">{rank}</span>
          <span className="s">{sym}</span>
        </div>
        <div className="tp-card-suit-center">{sym}</div>
        <div className="tp-card-corner-bottom">
          <span className="r">{rank}</span>
          <span className="s">{sym}</span>
        </div>
      </div>
    </div>
  );
}

export default function TeenPattiPage() {
  const { user, balance, setBalance } = useAuth();
  const [status, setStatus] = useState(null);
  const [remaining, setRemaining] = useState(25);
  const [chip, setChip] = useState(100);
  const [chipInput, setChipInput] = useState('100');
  const [target, setTarget] = useState('player_a');
  const [myBets, setMyBets] = useState([]);
  const [roundHistory, setRoundHistory] = useState([]);
  const [activeTab, setActiveTab] = useState('mybets');
  const [soundOn, setSoundOn] = useState(true);
  const [showRules, setShowRules] = useState(false);
  const [winModal, setWinModal] = useState(null);
  const [msg, setMsg] = useState(null);
  const [revealStep, setRevealStep] = useState(0); // 0=face down, 1..6 staggered card reveal
  const [inactiveMsg, setInactiveMsg] = useState('');

  const roundIdRef = useRef('');
  const shownWinRoundRef = useRef('');
  const lastBeepSecRef = useRef(-1);
  const gameAllowed = useGameActive('teen_patti', Boolean(inactiveMsg));

  const setChipVal = (v) => {
    setChip(v);
    setChipInput(String(v));
  };

  const loadStatus = useCallback(async () => {
    const { ok, status: code, data } = await apiFetch('/api/teen-patti/status');
    if (code === 403 && data?.game_inactive) {
      setInactiveMsg(data.message || '20-20 Teen Patti is currently paused.');
      return;
    }
    if (ok && data.success) {
      setInactiveMsg('');
      if (data.round_id !== roundIdRef.current) {
        roundIdRef.current = data.round_id;
        setRevealStep(0);
      }
      setStatus(data);
      setRemaining(data.remaining_seconds);
      if (user && typeof data.balance === 'number') setBalance(data.balance);
      if (data.latest_win?.round_id && shownWinRoundRef.current !== data.latest_win.round_id) {
        shownWinRoundRef.current = data.latest_win.round_id;
        setWinModal(data.latest_win);
        playWinChime(soundOn);
      }
    }
  }, [setBalance, soundOn, user]);

  const loadMyBets = useCallback(async () => {
    if (!user) return;
    const { ok, data } = await apiFetch('/api/teen-patti/my-bets');
    if (ok && data.success) setMyBets(data.bets || []);
  }, [user]);

  const loadHistory = useCallback(async () => {
    const { ok, data } = await apiFetch('/api/teen-patti/history');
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
    const t = setInterval(() => {
      setRemaining((s) => {
        const next = Math.max(0, s - 1);
        if (next >= 1 && next <= 5 && lastBeepSecRef.current !== next) {
          lastBeepSecRef.current = next;
          playBeep(soundOn, 780, 0.06);
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [soundOn]);

  // Run sequential card dealing animation in last 5s locked window (or reveal settled round)
  useEffect(() => {
    const lastRound = status?.last_round;
    if (!status?.is_locked && remaining > 5) {
      setRevealStep(0);
      return undefined;
    }
    if (!lastRound) return undefined;
    if (revealStep >= 6) return undefined;
    const timer = setTimeout(() => {
      setRevealStep((prev) => {
        const next = prev + 1;
        playDealSound(soundOn);
        setTimeout(() => playCardFlipSound(soundOn), 90);
        return next;
      });
    }, 320);
    return () => clearTimeout(timer);
  }, [remaining, revealStep, soundOn, status?.is_locked, status?.last_round]);

  const minBet = Number(status?.min_bet ?? 5);
  const maxBet = Number(status?.max_bet ?? 25000);

  const submitBet = async () => {
    if (!user) {
      setMsg({ type: 'error', text: 'Please login first.' });
      return;
    }
    if (status?.is_locked) {
      setMsg({ type: 'error', text: 'Betting is locked for this round.' });
      return;
    }
    const stake = Number(chip);
    if (!Number.isFinite(stake) || stake < minBet || stake > maxBet) {
      setMsg({ type: 'error', text: `Bet amount must be between ₹${minBet} and ₹${maxBet}.` });
      return;
    }
    const { ok, data } = await apiFetch('/api/teen-patti/place-bet', {
      method: 'POST',
      body: JSON.stringify({ bet_type: target, amount: stake }),
    });
    setMsg({ type: ok && data.success ? 'success' : 'error', text: data.message });
    if (ok && data.success) {
      playChipSound(soundOn);
      setBalance(data.new_balance);
      loadStatus();
      loadMyBets();
    }
  };

  if (!gameAllowed) {
    return <GameMaintenanceBanner gameName="20-20 Teen Patti" message={inactiveMsg} />;
  }

  const last = status?.last_round;
  const roadmap = status?.roadmap || [];
  const totalR = Math.max(1, roadmap.length);
  const aPct = roadmap.length ? Math.round((roadmap.filter((r) => r.winner === 'player_a').length / totalR) * 100) : 45;
  const tiePct = roadmap.length ? Math.round((roadmap.filter((r) => r.winner === 'tie').length / totalR) * 100) : 10;
  const bPct = Math.max(0, 100 - aPct - tiePct);

  const duration = Number(status?.duration || 25);
  const playerOdds = status?.odds?.player || 1.95;
  const tieOdds = status?.odds?.tie || 9.0;
  const circ = 2 * Math.PI * 45;
  const dashOffset = circ * (1 - Math.min(1, Math.max(0, remaining / duration)));

  const dealComplete = Boolean(last && revealStep >= 6);
  const betsSummary = status?.bets_summary || {};
  const activeBets = status?.my_active_bets || [];
  const myActiveTotal = (bt) =>
    activeBets.filter((b) => b.bet_type === bt).reduce((s, b) => s + Number(b.amount || 0), 0);

  const targetLabels = {
    player_a: `PLAYER A (${Number(playerOdds).toFixed(2)}X)`,
    player_b: `PLAYER B (${Number(playerOdds).toFixed(2)}X)`,
    tie: `TIE (${Number(tieOdds).toFixed(2)}X)`,
    pair_plus_a: 'PAIR PLUS A (UP TO 40X)',
    pair_plus_b: 'PAIR PLUS B (UP TO 40X)',
  };

  return (
    <div className="tp-arena-container py-1 py-md-2 px-1 px-md-3">
      <style>{TEEN_PATTI_CSS}</style>

      {/* TOP BAR NAVIGATION */}
      <div className="tp-topbar d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
        <div className="d-flex align-items-center gap-2">
          <Link to="/" className="btn btn-sm btn-outline-light rounded-pill px-3 py-1">
            <i className="fa-solid fa-arrow-left me-1"></i> Lobby
          </Link>
          <div className="d-none d-sm-flex align-items-center gap-2">
            <span className="fs-5 fw-bold text-white tracking-wide">20-20 TEEN PATTI</span>
            <span className="badge bg-danger rounded-pill px-2 py-1">
              <i className="fa-solid fa-circle-dot me-1"></i> LIVE
            </span>
          </div>
        </div>

        <div className="d-flex align-items-center gap-2 flex-wrap">
          <div className="tp-round-pill">
            <i className="fa-solid fa-shield-halved text-warning"></i>
            <span>ROUND #{status?.round_id || '---'}</span>
          </div>
          <RoundPlayersBadge gameKey="teen_patti" roundId={status?.round_id || ''} />
        </div>

        <div className="d-flex align-items-center gap-2">
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary rounded-circle"
            onClick={() => setSoundOn((s) => !s)}
            style={{ width: '36px', height: '36px' }}
          >
            <i className={`fa-solid ${soundOn ? 'fa-volume-high text-warning' : 'fa-volume-xmark'}`}></i>
          </button>
          <button
            type="button"
            className="btn btn-sm btn-outline-info rounded-circle"
            onClick={() => setShowRules(true)}
            style={{ width: '36px', height: '36px' }}
          >
            <i className="fa-solid fa-circle-question"></i>
          </button>

          {user ? (
            <Link to="/wallet/deposit" className="wallet-pill" title="My Balance">
              <i className="fa-solid fa-wallet text-info"></i>
              <span className="wallet-amt">₹{Number(balance || 0).toFixed(2)}</span>
              <span className="badge bg-success rounded-circle p-1">
                <i className="fa-solid fa-plus text-white"></i>
              </span>
            </Link>
          ) : (
            <Link to="/login" className="btn btn-sm btn-warning rounded-pill px-3 py-1 fw-bold">
              <i className="fa-solid fa-right-to-bracket me-1"></i> Login
            </Link>
          )}
        </div>
      </div>

      {msg ? (
        <div className={`alert ${msg.type === 'success' ? 'alert-success' : 'alert-danger'} rounded-4 py-2 px-3 small mb-2 d-flex justify-content-between align-items-center`}>
          <span>{msg.text}</span>
          <button type="button" className="btn-close btn-sm" onClick={() => setMsg(null)}></button>
        </div>
      ) : null}

      {/* MAIN CASINO FELT TABLE */}
      <div className="tp-felt-table">
        {/* DEALER STAGE & TIMER */}
        <div className="tp-dealer-stage">
          <div className="tp-shoe-box">
            <i className="fa-solid fa-diamond text-warning"></i>
            <span>VIP LIVE DEALER SHOE</span>
            <i className="fa-solid fa-diamond text-warning"></i>
          </div>

          <div className="tp-timer-wrap">
            <svg className="tp-timer-svg" viewBox="0 0 100 100">
              <circle className="tp-timer-circle-bg" cx="50" cy="50" r="45"></circle>
              <circle
                className="tp-timer-circle-progress"
                cx="50"
                cy="50"
                r="45"
                style={{ strokeDasharray: circ, strokeDashoffset: dashOffset, stroke: remaining <= 5 ? '#ef4444' : remaining <= 10 ? '#f59e0b' : '#10b981' }}
              ></circle>
            </svg>
            <div className="tp-timer-center-text">
              <div className="tp-timer-seconds">{String(remaining).padStart(2, '0')}</div>
              <div className="tp-timer-label">SECONDS</div>
            </div>
          </div>

          <div className="tp-phase-banner">
            {dealComplete && last?.winner ? (
              <span className="text-warning fw-bold">
                <i className="fa-solid fa-crown me-1"></i>
                {last.winner === 'player_a' ? 'PLAYER A WON!' : last.winner === 'player_b' ? 'PLAYER B WON!' : 'ROUND TIE!'}
              </span>
            ) : status?.is_locked ? (
              <span className="text-danger">
                <i className="fa-solid fa-lock me-1"></i> BETS CLOSED • DEALING CARDS
              </span>
            ) : (
              <span className="text-success">
                <i className="fa-solid fa-circle-check me-1"></i> BETTING OPEN • PLACE CHIPS
              </span>
            )}
          </div>
        </div>

        {/* 3D CARDS DEALING BATTLE ARENA */}
        <div className="tp-battle-arena">
          {/* PLAYER A ZONE */}
          <div className={`tp-team-zone tp-zone-a ${dealComplete && last?.winner === 'player_a' ? 'winner-pulse' : ''}`}>
            <div className="tp-zone-header">
              <div className="tp-zone-title text-primary">
                <i className="fa-solid fa-shield-cat"></i>
                <span>PLAYER A</span>
              </div>
              <div className="tp-rank-badge">{dealComplete ? last?.player_a_rank_title : 'Waiting for deal...'}</div>
            </div>

            <div className="tp-cards-rack">
              {[0, 1, 2].map((i) => (
                <Card3D key={i} card={last?.player_a_cards?.[i]} revealed={revealStep >= i + 1} />
              ))}
            </div>

            <button
              type="button"
              className={`tp-bet-slot-btn tp-bet-btn-a mb-2 ${target === 'player_a' ? 'active-target' : ''}`}
              onClick={() => {
                playChipSound(soundOn);
                setTarget('player_a');
              }}
            >
              <div className="d-flex align-items-center justify-content-between mb-1">
                <span className="tp-bet-title text-primary">
                  <i className="fa-solid fa-user me-1"></i> PLAYER A
                </span>
                <span className="tp-bet-odds bg-primary text-white">{Number(playerOdds).toFixed(2)}X</span>
              </div>
              <div className="d-flex align-items-center justify-content-between flex-wrap gap-1">
                <span className="small text-white-50 font-monospace">Pool: ₹{Number(betsSummary.player_a || 0).toFixed(0)}</span>
                {myActiveTotal('player_a') > 0 && (
                  <span className="badge bg-warning text-dark font-monospace">My Bet: ₹{myActiveTotal('player_a').toFixed(0)}</span>
                )}
              </div>
            </button>

            <div
              className={`tp-pair-plus-card ${target === 'pair_plus_a' ? 'active-target' : ''}`}
              onClick={() => {
                playChipSound(soundOn);
                setTarget('pair_plus_a');
              }}
            >
              <div>
                <div className="small fw-bold text-light">
                  <i className="fa-solid fa-sparkles text-warning me-1"></i> PAIR PLUS A
                </div>
                <div className="text-white-50" style={{ fontSize: '0.72rem' }}>
                  Pair or better • Pool: ₹{Number(betsSummary.pair_plus_a || 0).toFixed(0)}
                </div>
              </div>
              <div className="text-end">
                <span className="badge bg-warning text-dark font-monospace fw-bold">UP TO 40X</span>
                {myActiveTotal('pair_plus_a') > 0 && (
                  <div className="small text-info fw-bold mt-1">₹{myActiveTotal('pair_plus_a').toFixed(0)}</div>
                )}
              </div>
            </div>
          </div>

          {/* CENTER TIE ZONE */}
          <div className="tp-tie-zone-col">
            <div
              className={`tp-tie-box ${target === 'tie' ? 'active-target' : ''}`}
              onClick={() => {
                playChipSound(soundOn);
                setTarget('tie');
              }}
            >
              <div className="text-warning mb-1" style={{ fontSize: '1.4rem' }}>
                <i className="fa-solid fa-handshake"></i>
              </div>
              <div className="fw-bold text-white fs-6">TIE</div>
              <div className="badge bg-success font-monospace fw-bold px-3 py-1 my-1">{Number(tieOdds).toFixed(2)}X</div>
              <div className="small text-white-50 mt-1" style={{ fontSize: '0.72rem' }}>
                If Tie, A &amp; B bets refunded!
              </div>
              {myActiveTotal('tie') > 0 && (
                <div className="badge bg-warning text-dark font-monospace mt-2">My Bet: ₹{myActiveTotal('tie').toFixed(0)}</div>
              )}
            </div>

            <div className="text-center">
              <span className="badge bg-dark border border-secondary text-white-50 px-3 py-2 rounded-pill" style={{ fontSize: '0.75rem' }}>
                <i className="fa-solid fa-bolt text-warning me-1"></i> Fast {duration}s Game
              </span>
            </div>
          </div>

          {/* PLAYER B ZONE */}
          <div className={`tp-team-zone tp-zone-b ${dealComplete && last?.winner === 'player_b' ? 'winner-pulse' : ''}`}>
            <div className="tp-zone-header">
              <div className="tp-zone-title text-danger">
                <i className="fa-solid fa-shield-halved"></i>
                <span>PLAYER B</span>
              </div>
              <div className="tp-rank-badge">{dealComplete ? last?.player_b_rank_title : 'Waiting for deal...'}</div>
            </div>

            <div className="tp-cards-rack">
              {[0, 1, 2].map((i) => (
                <Card3D key={i} card={last?.player_b_cards?.[i]} revealed={revealStep >= i + 4} />
              ))}
            </div>

            <button
              type="button"
              className={`tp-bet-slot-btn tp-bet-btn-b mb-2 ${target === 'player_b' ? 'active-target' : ''}`}
              onClick={() => {
                playChipSound(soundOn);
                setTarget('player_b');
              }}
            >
              <div className="d-flex align-items-center justify-content-between mb-1">
                <span className="tp-bet-title text-danger">
                  <i className="fa-solid fa-user me-1"></i> PLAYER B
                </span>
                <span className="tp-bet-odds bg-danger text-white">{Number(playerOdds).toFixed(2)}X</span>
              </div>
              <div className="d-flex align-items-center justify-content-between flex-wrap gap-1">
                <span className="small text-white-50 font-monospace">Pool: ₹{Number(betsSummary.player_b || 0).toFixed(0)}</span>
                {myActiveTotal('player_b') > 0 && (
                  <span className="badge bg-warning text-dark font-monospace">My Bet: ₹{myActiveTotal('player_b').toFixed(0)}</span>
                )}
              </div>
            </button>

            <div
              className={`tp-pair-plus-card ${target === 'pair_plus_b' ? 'active-target' : ''}`}
              onClick={() => {
                playChipSound(soundOn);
                setTarget('pair_plus_b');
              }}
            >
              <div>
                <div className="small fw-bold text-light">
                  <i className="fa-solid fa-sparkles text-warning me-1"></i> PAIR PLUS B
                </div>
                <div className="text-white-50" style={{ fontSize: '0.72rem' }}>
                  Pair or better • Pool: ₹{Number(betsSummary.pair_plus_b || 0).toFixed(0)}
                </div>
              </div>
              <div className="text-end">
                <span className="badge bg-warning text-dark font-monospace fw-bold">UP TO 40X</span>
                {myActiveTotal('pair_plus_b') > 0 && (
                  <div className="small text-info fw-bold mt-1">₹{myActiveTotal('pair_plus_b').toFixed(0)}</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* BET CONTROLS & CASINO CHIP TRAY */}
      <div className="tp-controls-panel">
        <div className="row g-3 align-items-center">
          <div className="col-12 col-lg-7">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="small fw-bold text-white-50 text-uppercase" style={{ letterSpacing: '0.5px' }}>
                <i className="fa-solid fa-coins text-warning me-1"></i> Select Chip (Min ₹{minBet} • Max ₹{maxBet}):
              </span>
              <span className="small text-warning fw-bold">Target: {targetLabels[target]}</span>
            </div>

            <div className="tp-chips-tray">
              {[
                { val: 10, cls: 'chip-10', lbl: '₹10' },
                { val: 50, cls: 'chip-50', lbl: '₹50' },
                { val: 100, cls: 'chip-100', lbl: '₹100' },
                { val: 500, cls: 'chip-500', lbl: '₹500' },
                { val: 1000, cls: 'chip-1000', lbl: '₹1K' },
                { val: 5000, cls: 'chip-5000', lbl: '₹5K' },
              ].map((c) => (
                <div
                  key={c.val}
                  className={`tp-casino-chip ${c.cls} ${chip === c.val ? 'selected' : ''}`}
                  onClick={() => {
                    playChipSound(soundOn);
                    setChipVal(c.val);
                  }}
                >
                  {c.lbl}
                </div>
              ))}
            </div>
          </div>

          <div className="col-12 col-lg-5">
            <div className="row g-2 align-items-center">
              <div className="col-6">
                <div className="input-group">
                  <span className="input-group-text bg-dark border-secondary text-warning fw-bold">₹</span>
                  <input
                    type="number"
                    className="form-control tp-amount-input"
                    value={chipInput}
                    min={minBet}
                    max={maxBet}
                    onChange={(e) => {
                      setChipInput(e.target.value);
                      const v = Number(e.target.value);
                      if (Number.isFinite(v)) setChip(v);
                    }}
                    onBlur={() => {
                      const v = Math.max(minBet, Math.min(maxBet, Number(chipInput) || minBet));
                      setChipVal(v);
                    }}
                  />
                </div>
              </div>
              <div className="col-3">
                <button
                  type="button"
                  className="btn btn-outline-secondary w-100 fw-bold"
                  onClick={() => setChipVal(Math.min(maxBet, Math.max(minBet, (Number(chip) || minBet) * 2)))}
                >
                  2X
                </button>
              </div>
              <div className="col-3">
                <button type="button" className="btn btn-outline-danger w-100 fw-bold" onClick={() => setChipVal(minBet)}>
                  Clear
                </button>
              </div>
              <div className="col-12 mt-2">
                <button type="button" disabled={status?.is_locked} className="btn-tp-place-bet" onClick={submitBet}>
                  <i className="fa-solid fa-bolt me-1"></i> {status?.is_locked ? 'BETS LOCKED' : 'PLACE BET'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ROADMAP & BEAD PLATE */}
      <div className="tp-roadmap-card">
        <div className="d-flex align-items-center justify-content-between mb-2">
          <div className="small fw-bold text-white-50 text-uppercase">
            <i className="fa-solid fa-chart-simple text-info me-1"></i> Live Streak Roadmap (Last 20 Rounds)
          </div>
          <div className="small text-white-50">
            <span className="text-primary fw-bold me-2">A: {aPct}%</span>
            <span className="text-success fw-bold me-2">T: {tiePct}%</span>
            <span className="text-danger fw-bold">B: {bPct}%</span>
          </div>
        </div>

        <div className="tp-beads-rail">
          {roadmap.length === 0 ? (
            <div className="text-white-50 small py-2">No completed rounds recorded yet.</div>
          ) : (
            roadmap.map((rh) => (
              <div
                key={rh.round_id}
                title={`Round #${rh.round_id} • Winner: ${rh.winner}`}
                className={`tp-bead-circle ${rh.winner === 'player_a' ? 'tp-bead-a' : rh.winner === 'player_b' ? 'tp-bead-b' : 'tp-bead-tie'}`}
              >
                {rh.winner === 'player_a' ? 'A' : rh.winner === 'player_b' ? 'B' : 'T'}
              </div>
            ))
          )}
        </div>

        <div className="tp-win-ratio-bar">
          <div className="bg-primary" style={{ width: `${aPct}%` }}></div>
          <div className="bg-success" style={{ width: `${tiePct}%` }}></div>
          <div className="bg-danger" style={{ width: `${bPct}%` }}></div>
        </div>
      </div>

      {/* 3-TAB BOTTOM ARENA */}
      <div className="card tp-bottom-data-card border-0 shadow-lg rounded-4 p-3 mt-4" style={{ background: 'rgba(10, 16, 28, 0.95)', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
        <ul className="nav nav-tabs tp-nav-tabs border-bottom border-secondary border-opacity-25">
          <li className="nav-item">
            <button type="button" className={`nav-link ${activeTab === 'mybets' ? 'active' : ''}`} onClick={() => setActiveTab('mybets')}>
              <i className="fa-solid fa-clock-rotate-left me-1"></i> My Bets{' '}
              {myBets.length > 0 ? <span className="badge bg-success ms-1">{myBets.length}</span> : null}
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
              <i className="fa-solid fa-list-ol text-info me-1"></i> Round History
            </button>
          </li>
          <li className="nav-item">
            <button type="button" className={`nav-link ${activeTab === 'paytable' ? 'active' : ''}`} onClick={() => setActiveTab('paytable')}>
              <i className="fa-solid fa-trophy text-warning me-1"></i> Hand Rankings &amp; Rules
            </button>
          </li>
        </ul>

        <div className="tab-content pt-3">
          {activeTab === 'mybets' ? (
            <div className="table-responsive">
              <table className="table tp-table mb-0">
                <thead>
                  <tr>
                    <th>Round ID</th>
                    <th>Bet Type</th>
                    <th>Odds</th>
                    <th>Stake</th>
                    <th>Payout</th>
                    <th>Status</th>
                    <th>Time (IST)</th>
                  </tr>
                </thead>
                <tbody>
                  {!user ? (
                    <tr>
                      <td colSpan={7} className="text-center py-4 text-secondary">
                        Please <Link to="/login" className="text-warning fw-bold text-decoration-none">Login</Link> to view your bets.
                      </td>
                    </tr>
                  ) : myBets.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-4 text-secondary">No Teen Patti bets placed yet.</td>
                    </tr>
                  ) : (
                    myBets.map((b) => (
                      <tr key={b.id}>
                        <td className="font-monospace">{b.round_id}</td>
                        <td className="text-uppercase fw-bold">{String(b.bet_type).replace(/_/g, ' ')}</td>
                        <td className="font-monospace text-info">{Number(b.odds || 0).toFixed(2)}x</td>
                        <td className="font-monospace">₹{Number(b.bet_amount).toFixed(2)}</td>
                        <td className="font-monospace text-success">{b.status === 'won' ? `+₹${Number(b.win_amount).toFixed(2)}` : '₹0.00'}</td>
                        <td>
                          <span className={`badge ${b.status === 'won' ? 'bg-success' : b.status === 'lost' ? 'bg-danger' : 'bg-warning text-dark'}`}>
                            {b.status}
                          </span>
                        </td>
                        <td className="small text-white-50">{fmtIst(b.created_at)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          ) : activeTab === 'history' ? (
            <div className="table-responsive">
              <table className="table tp-table mb-0">
                <thead>
                  <tr>
                    <th>Round ID</th>
                    <th>Player A Hand</th>
                    <th>Player B Hand</th>
                    <th>Winner</th>
                    <th>Time (IST)</th>
                  </tr>
                </thead>
                <tbody>
                  {roundHistory.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-4 text-secondary">No round history yet.</td>
                    </tr>
                  ) : (
                    roundHistory.map((r) => (
                      <tr key={r.round_id}>
                        <td className="font-monospace text-warning">#{r.round_id}</td>
                        <td className="small">{r.player_a_rank_title || '-'}</td>
                        <td className="small">{r.player_b_rank_title || '-'}</td>
                        <td>
                          <span className={`badge text-uppercase ${r.winner === 'player_a' ? 'bg-primary' : r.winner === 'player_b' ? 'bg-danger' : 'bg-success'}`}>
                            {r.winner?.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="small text-white-50">{fmtIst(r.created_at)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-light small" style={{ lineHeight: 1.7 }}>
              <p className="mb-1"><strong>1. Trail (Three of a Kind):</strong> 40X on Pair Plus</p>
              <p className="mb-1"><strong>2. Pure Sequence (Straight Flush):</strong> 30X on Pair Plus</p>
              <p className="mb-1"><strong>3. Sequence (Straight):</strong> 10X on Pair Plus</p>
              <p className="mb-1"><strong>4. Color (Flush):</strong> 5X on Pair Plus</p>
              <p className="mb-0"><strong>5. Pair:</strong> 2X on Pair Plus</p>
            </div>
          )}
        </div>
      </div>

      {/* Rules Modal */}
      {showRules && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.65)' }} onClick={() => setShowRules(false)}>
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content bg-dark text-white border-secondary rounded-4 p-3">
              <div className="modal-header border-secondary">
                <h5 className="modal-title fw-bold">
                  <i className="fa-solid fa-heart text-danger me-2"></i>20-20 Teen Patti Rules &amp; Odds
                </h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowRules(false)}></button>
              </div>
              <div className="modal-body small text-light" style={{ lineHeight: 1.7 }}>
                <p>Pick <strong>Player A</strong>, <strong>Player B</strong>, <strong>Tie</strong>, or <strong>Pair Plus A/B</strong> before countdown locks.</p>
                <table className="table table-dark table-sm table-bordered mb-2">
                  <tbody>
                    <tr><td>Player A / Player B</td><td className="text-end fw-bold">{Number(playerOdds).toFixed(2)}X</td></tr>
                    <tr><td>Tie</td><td className="text-end fw-bold">{Number(tieOdds).toFixed(2)}X (A/B refunded)</td></tr>
                    <tr><td>Pair Plus Trail / Pure Seq / Seq / Color / Pair</td><td className="text-end fw-bold text-warning">40X / 30X / 10X / 5X / 2X</td></tr>
                  </tbody>
                </table>
                <div className="text-white-50">Bet limits: ₹{minBet} to ₹{maxBet.toLocaleString('en-IN')}.</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* #winCelebrationModal */}
      {winModal && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.72)' }} onClick={() => setWinModal(null)}>
          <div className="modal-dialog modal-dialog-centered modal-sm" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content text-center border-0 rounded-4 shadow-lg overflow-hidden" style={{ background: 'linear-gradient(135deg, #064e3b, #0f172a)', color: '#fff' }}>
              <div className="modal-body p-4">
                <div className="display-4 text-warning mb-2"><i className="fa-solid fa-trophy"></i></div>
                <h5 className="fw-bold mb-1">Winner!</h5>
                <div className="small text-white-50 mb-3">Round #{winModal.round_id}</div>
                <div className="p-3 rounded-3 mb-3 bg-success bg-opacity-25 border border-success">
                  <div className="small text-success fw-bold">TOTAL WON</div>
                  <div className="fs-2 fw-bold text-warning font-monospace">+₹{Number(winModal.win_amount || winModal.total_won || 0).toFixed(2)}</div>
                </div>
                <button type="button" className="btn btn-warning text-dark rounded-pill px-4 fw-bold" onClick={() => setWinModal(null)}>
                  Collect &amp; Play Next
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
