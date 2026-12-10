import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { GameMaintenanceBanner, RoundPlayersBadge, useGameActive } from '../../components/GameGuard';
import { useAuth } from '../../context/AuthContext';
import { VORTEX_CSS } from '../../styles/vortexCss';
import { apiFetch } from '../../utils/api';
import {
  playBustSound,
  playCashoutSound,
  playLevelUpSound,
  playWheelTick,
} from '../../utils/sound';

function polar(cx, cy, r, deg) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [Number((cx + r * Math.cos(rad)).toFixed(2)), Number((cy + r * Math.sin(rad)).toFixed(2))];
}

export default function VortexPage() {
  const { user, balance, setBalance } = useAuth();
  const [game, setGame] = useState(null);
  const [ringsConfig, setRingsConfig] = useState({});
  const [history, setHistory] = useState([]);
  const [minBet, setMinBet] = useState(1);
  const [maxBet, setMaxBet] = useState(25000);
  const [amount, setAmount] = useState(5);
  const [amountInput, setAmountInput] = useState('5');
  const [angles, setAngles] = useState({ 1: 0, 2: 0, 3: 0 });
  const [spinning, setSpinning] = useState(false);
  const [holdPct, setHoldPct] = useState(0);
  const [soundOn, setSoundOn] = useState(true);
  const [showRules, setShowRules] = useState(false);
  const [msg, setMsg] = useState(null);
  const [inactiveMsg, setInactiveMsg] = useState('');

  const minInitRef = useRef(false);
  const tickIntervalRef = useRef(null);
  const holdTimerRef = useRef(null);
  const gameAllowed = useGameActive('vortex', Boolean(inactiveMsg));

  const setBetAmount = (v) => {
    setAmount(v);
    setAmountInput(String(v));
  };

  const loadStatus = useCallback(async () => {
    const [sRes, hRes] = await Promise.all([
      apiFetch('/api/vortex/status'),
      user ? apiFetch('/api/vortex/history') : Promise.resolve({ ok: false }),
    ]);
    if (sRes.status === 403 && sRes.data?.game_inactive) {
      setInactiveMsg(sRes.data.message || 'Vortex Wheel is currently paused.');
      return;
    }
    if (sRes.ok && sRes.data.success) {
      setInactiveMsg('');
      const min = Number(sRes.data.min_bet ?? 1);
      const max = Number(sRes.data.max_bet ?? 25000);
      setMinBet(min);
      setMaxBet(max);
      if (!minInitRef.current) {
        minInitRef.current = true;
        const initAmt = Math.max(min, Math.min(max, 5));
        setBetAmount(initAmt);
      }
      setGame(sRes.data.active_game);
      setRingsConfig(sRes.data.rings_config || {});
      if (user && typeof sRes.data.balance === 'number') setBalance(sRes.data.balance);
    }
    if (hRes.ok && hRes.data.success) setHistory(hRes.data.history || []);
  }, [setBalance, user]);

  useEffect(() => {
    loadStatus();
    return () => {
      if (tickIntervalRef.current) clearInterval(tickIntervalRef.current);
      if (holdTimerRef.current) clearInterval(holdTimerRef.current);
    };
  }, [loadStatus]);

  const handleSpinAction = useCallback(async () => {
    if (!user) {
      setMsg({ type: 'error', text: 'Please login first.' });
      return;
    }
    if (spinning) return;

    const stake = Number(amount);
    if ((!game || game.status !== 'active') && (!Number.isFinite(stake) || stake < minBet || stake > maxBet)) {
      setMsg({ type: 'error', text: `Bet must be between ₹${minBet} and ₹${maxBet}.` });
      return;
    }

    setSpinning(true);
    setMsg(null);

    try {
      let currentGame = game;
      if (!currentGame || currentGame.status !== 'active') {
        const startRes = await apiFetch('/api/vortex/start', {
          method: 'POST',
          body: JSON.stringify({ amount: stake }),
        });
        if (!startRes.ok || !startRes.data.success) {
          setMsg({ type: 'error', text: startRes.data.message });
          setSpinning(false);
          return;
        }
        setBalance(startRes.data.new_balance);
        currentGame = startRes.data.game;
        setGame(currentGame);
      }

      const spinRes = await apiFetch('/api/vortex/spin', { method: 'POST' });
      if (spinRes.ok && spinRes.data.success) {
        const sp = spinRes.data.spin;
        if (sp) {
          setAngles((prev) => {
            const cur = prev[sp.ring] || 0;
            const alignedBase = Math.ceil(cur / 360) * 360;
            const modOffset = ((Number(sp.stop_angle || 0) % 360) + 360) % 360;
            return {
              ...prev,
              [sp.ring]: alignedBase + 5 * 360 + modOffset,
            };
          });
        }

        if (tickIntervalRef.current) clearInterval(tickIntervalRef.current);
        tickIntervalRef.current = setInterval(() => {
          playWheelTick(soundOn, 720 + Math.random() * 180);
        }, 65);

        setTimeout(() => {
          if (tickIntervalRef.current) {
            clearInterval(tickIntervalRef.current);
            tickIntervalRef.current = null;
          }
          setGame(spinRes.data.game);
          if (spinRes.data.result === 'bust') {
            playBustSound(soundOn);
            setMsg({ type: 'error', text: spinRes.data.message });
            loadStatus();
          } else if (spinRes.data.status === 'cashed_out') {
            playCashoutSound(soundOn);
            setBalance(spinRes.data.new_balance);
            setMsg({ type: 'success', text: spinRes.data.message });
            loadStatus();
          } else {
            playLevelUpSound(soundOn);
            setMsg({ type: 'success', text: spinRes.data.message });
          }
          setSpinning(false);
        }, 1750);
      } else {
        setMsg({ type: 'error', text: spinRes.data.message || 'Spin failed' });
        setSpinning(false);
      }
    } catch {
      if (tickIntervalRef.current) clearInterval(tickIntervalRef.current);
      setSpinning(false);
    }
  }, [amount, game, loadStatus, maxBet, minBet, setBalance, soundOn, spinning, user]);

  const startHoldSpin = () => {
    if (spinning || holdTimerRef.current) return;
    let pct = 0;
    setHoldPct(8);
    holdTimerRef.current = setInterval(() => {
      pct += 25;
      setHoldPct(Math.min(100, pct));
      if (pct >= 100) {
        clearInterval(holdTimerRef.current);
        holdTimerRef.current = null;
        setHoldPct(0);
        handleSpinAction();
      }
    }, 65);
  };

  const cancelHoldSpin = () => {
    if (holdTimerRef.current) {
      clearInterval(holdTimerRef.current);
      holdTimerRef.current = null;
      setHoldPct(0);
      handleSpinAction();
    }
  };

  const handlePartCashout = async () => {
    if (!isActive || spinning || !canPartCashout) return;
    if (!window.confirm(`Collect 50% Part Cashout (₹${partPayout}) and continue spinning with the remaining half?`)) return;
    const { ok, data } = await apiFetch('/api/vortex/part-cashout', { method: 'POST' });
    setMsg({ type: ok && data.success ? 'success' : 'error', text: data.message });
    if (ok && data.success) {
      playCashoutSound(soundOn);
      setBalance(data.new_balance);
      setGame(data.game);
    }
  };

  const handleCashout = async () => {
    if (!isActive || spinning) return;
    const { ok, data } = await apiFetch('/api/vortex/cashout', { method: 'POST' });
    setMsg({ type: ok && data.success ? 'success' : 'error', text: data.message });
    if (ok && data.success) {
      playCashoutSound(soundOn);
      setBalance(data.new_balance);
      setGame(data.game);
      loadStatus();
    }
  };

  const renderRing = (ringNum, rOut, rIn, textRadius) => {
    const sectors = ringsConfig[ringNum]?.sectors || [];
    if (!sectors.length) return null;
    const step = 360 / sectors.length;

    return sectors.map((sec, i) => {
      const a1 = i * step;
      const a2 = (i + 1) * step;
      const [x1, y1] = polar(230, 230, rOut, a1);
      const [x2, y2] = polar(230, 230, rOut, a2);
      const [x3, y3] = polar(230, 230, rIn, a2);
      const [x4, y4] = polar(230, 230, rIn, a1);
      const d = `M ${x1} ${y1} A ${rOut} ${rOut} 0 0 1 ${x2} ${y2} L ${x3} ${y3} A ${rIn} ${rIn} 0 0 0 ${x4} ${y4} Z`;
      const midA = a1 + step / 2;
      const [tx, ty] = polar(230, 230, textRadius, midA);

      let fill = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(15,23,42,0.65)';
      let stroke = 'rgba(255,255,255,0.08)';
      if (sec.type === 'bust') {
        fill = 'url(#blastWedgeGrad)';
        stroke = 'rgba(239, 68, 68, 0.75)';
      } else if (ringNum === 3 && String(sec.label).includes('200X')) {
        fill = 'url(#jackpotGrad)';
        stroke = '#fde047';
      } else if (ringNum === 3 && String(sec.label).includes('BONUS')) {
        fill = 'rgba(236,72,153,0.25)';
        stroke = '#ec4899';
      } else if (sec.advance) {
        fill = ringNum === 2 ? 'url(#earthAdvanceGrad)' : 'url(#waterAdvanceGrad)';
        stroke = ringNum === 2 ? 'rgba(74, 222, 128, 0.85)' : 'rgba(56, 189, 248, 0.85)';
      }

      return (
        <g key={`${ringNum}-${i}`}>
          <path d={d} fill={fill} stroke={stroke} strokeWidth="1.2" />
          <line x1={x1} y1={y1} x2={x4} y2={y4} stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
          <text
            x={tx}
            y={ty}
            textAnchor="middle"
            dominantBaseline="central"
            transform={`rotate(${midA}, ${tx}, ${ty})`}
            fill={sec.color}
            fontSize={ringNum === 3 ? '10' : '11'}
            fontFamily="Outfit, sans-serif"
            fontWeight="900"
            letterSpacing="0.5"
          >
            {sec.label}
          </text>
        </g>
      );
    });
  };

  if (!gameAllowed) {
    return <GameMaintenanceBanner gameName="Vortex Elemental Wheel" message={inactiveMsg} />;
  }

  const isActive = game?.status === 'active';
  const currentRing = game?.current_ring || 1;
  const canPartCashout = Boolean(game?.can_part_cashout ?? (!game?.part_cashed_out && Number(game?.current_multiplier || 1) > 1.0));
  const partPayout = game?.payout_amount && canPartCashout ? (Number(game.payout_amount) / 2).toFixed(2) : '0.00';

  return (
    <div className="vortex-wrapper">
      <style>{VORTEX_CSS}</style>

      <div className="vortex-cabinet">
        <div className="vortex-topbar">
          <Link to="/" className="vtx-btn-icon" title="Exit to Lobby">
            <i className="fa-solid fa-chevron-left"></i>
          </Link>

          {user ? (
            <div className="vtx-wallet-pill">
              <i className="fa-solid fa-coins text-warning"></i>
              <span className="vtx-wallet-amount">₹{Number(balance || 0).toFixed(2)}</span>
              <Link
                to="/wallet/deposit"
                className="btn btn-sm btn-warning rounded-circle p-0 ms-1 d-flex align-items-center justify-content-center"
                style={{ width: '20px', height: '20px', fontSize: '0.7rem', fontWeight: 800, color: '#000' }}
              >
                +
              </Link>
            </div>
          ) : (
            <Link to="/login" className="btn btn-sm btn-outline-warning rounded-pill px-3 fw-bold">
              Login
            </Link>
          )}

          <div className="d-flex align-items-center gap-2">
            <RoundPlayersBadge gameKey="vortex" roundId={game?.id || ''} />
            <button type="button" className="vtx-btn-icon" onClick={() => setSoundOn((s) => !s)} title="Sound Toggle">
              <i className={`fa-solid ${soundOn ? 'fa-volume-high text-warning' : 'fa-volume-xmark text-secondary'}`}></i>
            </button>
            <button type="button" className="vtx-btn-icon" onClick={() => setShowRules(true)} title="How to Play">
              <i className="fa-solid fa-circle-question"></i>
            </button>
          </div>
        </div>

        <div className="vortex-logo-box">
          <h1 className="vortex-logo-text">VORTEX</h1>
          <div className="vortex-logo-sub">OFFICIAL GAME</div>
        </div>

        <div className="rings-status-bar">
          <div className={`ring-badge ring-1 ${currentRing === 1 ? 'active' : ''}`}>
            <i className="fa-solid fa-water me-1"></i> Ring 1 • 🌊 Water
          </div>
          <div className={`ring-badge ring-2 ${currentRing === 2 ? 'active' : ''}`}>
            <i className="fa-solid fa-leaf me-1"></i> Ring 2 • 🦠 Earth
          </div>
          <div className={`ring-badge ring-3 ${currentRing === 3 ? 'active' : ''}`}>
            <i className="fa-solid fa-fire me-1"></i> Ring 3 • 🔥 Fire
          </div>
        </div>

        <div className="wheel-stage">
          <div className="wheel-pointer">
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <defs>
                <linearGradient id="pointerGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#fef08a" />
                  <stop offset="50%" stopColor="#eab308" />
                  <stop offset="100%" stopColor="#ca8a04" />
                </linearGradient>
              </defs>
              <polygon points="14,26 3,5 25,5" fill="url(#pointerGrad)" stroke="#fde047" strokeWidth="1.8" />
              <circle cx="14" cy="9" r="3.5" fill="#ef4444" stroke="#ffffff" strokeWidth="1" />
            </svg>
          </div>

          <svg className="wheel-svg-container" viewBox="0 0 460 460">
            <defs>
              <radialGradient id="waterCoreGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.95" />
                <stop offset="45%" stopColor="#0284c7" stopOpacity="0.95" />
                <stop offset="80%" stopColor="#0369a1" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#082f49" stopOpacity="1" />
              </radialGradient>
              <linearGradient id="waterRimGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#7dd3fc" />
                <stop offset="50%" stopColor="#0284c7" />
                <stop offset="100%" stopColor="#0369a1" />
              </linearGradient>
              <radialGradient id="blastWedgeGrad" cx="50%" cy="50%" r="60%">
                <stop offset="0%" stopColor="#ef4444" stopOpacity="0.55" />
                <stop offset="70%" stopColor="#b91c1c" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#7f1d1d" stopOpacity="0.2" />
              </radialGradient>
              <radialGradient id="waterAdvanceGrad" cx="50%" cy="50%" r="60%">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.5" />
                <stop offset="70%" stopColor="#0284c7" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#0c4a6e" stopOpacity="0.2" />
              </radialGradient>
              <radialGradient id="earthAdvanceGrad" cx="50%" cy="50%" r="60%">
                <stop offset="0%" stopColor="#4ade80" stopOpacity="0.5" />
                <stop offset="70%" stopColor="#16a34a" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#14532d" stopOpacity="0.2" />
              </radialGradient>
              <radialGradient id="jackpotGrad" cx="50%" cy="50%" r="60%">
                <stop offset="0%" stopColor="#fde047" stopOpacity="0.65" />
                <stop offset="70%" stopColor="#f59e0b" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#b45309" stopOpacity="0.2" />
              </radialGradient>
              <linearGradient id="rimGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#475569" />
                <stop offset="50%" stopColor="#0f172a" />
                <stop offset="100%" stopColor="#1e293b" />
              </linearGradient>
            </defs>

            <circle cx="230" cy="230" r="224" fill="#070a18" stroke="#1e293b" strokeWidth="4" />

            <g className="vtx-outer-leds">
              {Array.from({ length: 24 }, (_, l) => {
                const [lx, ly] = polar(230, 230, 221, l * 15);
                return <circle key={l} cx={lx} cy={ly} r="2.2" fill={l % 2 === 0 ? '#fde047' : '#38bdf8'} />;
              })}
            </g>

            {/* Ring 3 */}
            <g className="vtx-ring-group" style={{ transform: `rotate(${angles[3]}deg)` }}>
              <circle cx="230" cy="230" r="214" fill="none" stroke="url(#rimGradient)" strokeWidth="3" />
              <circle cx="230" cy="230" r="172" fill="none" stroke="#1e293b" strokeWidth="1.5" />
              {renderRing(3, 214, 172, 193)}
            </g>

            {/* Ring 2 */}
            <g className="vtx-ring-group" style={{ transform: `rotate(${angles[2]}deg)` }}>
              <circle cx="230" cy="230" r="168" fill="none" stroke="rgba(34, 197, 94, 0.35)" strokeWidth="2" />
              <circle cx="230" cy="230" r="122" fill="none" stroke="#1e293b" strokeWidth="1.5" />
              {renderRing(2, 168, 122, 145)}
            </g>

            {/* Ring 1 */}
            <g className="vtx-ring-group" style={{ transform: `rotate(${angles[1]}deg)` }}>
              <circle cx="230" cy="230" r="118" fill="none" stroke="rgba(2, 132, 199, 0.4)" strokeWidth="2" />
              <circle cx="230" cy="230" r="72" fill="none" stroke="#1e293b" strokeWidth="1.5" />
              {renderRing(1, 118, 72, 95)}
            </g>

            {/* Animated Water Center Core */}
            <g id="centerWaterCore" className="vtx-water-swirl">
              <circle cx="230" cy="230" r="68" fill="url(#waterCoreGrad)" stroke="url(#waterRimGrad)" strokeWidth="3" />
              <circle cx="230" cy="230" r="48" fill="none" stroke="rgba(56, 189, 248, 0.45)" strokeWidth="1.5" className="vtx-water-ripple-1" />
              <circle cx="230" cy="230" r="58" fill="none" stroke="rgba(14, 165, 233, 0.3)" strokeWidth="1" className="vtx-water-ripple-2" />
              <text x="230" y="217" textAnchor="middle" dominantBaseline="central" fontSize="28" className="vtx-center-water-emoji">
                🌊
              </text>
              <text x="230" y="244" textAnchor="middle" dominantBaseline="central" fill="#ffffff" fontFamily="'Outfit', sans-serif" fontWeight="900" fontSize="9" letterSpacing="1.5">
                INNER WATER
              </text>
              <text x="230" y="257" textAnchor="middle" dominantBaseline="central" fill="#7dd3fc" fontFamily="'JetBrains Mono', monospace" fontWeight="800" fontSize="7.5" letterSpacing="1">
                VORTEX CORE
              </text>
            </g>
          </svg>
        </div>

        {msg ? (
          <div className={`alert ${msg.type === 'success' ? 'alert-success' : 'alert-danger'} py-2 px-3 small mb-3 text-center`}>
            {msg.text}
          </div>
        ) : null}

        <div className="payout-live-strip">
          <div>
            <div className="payout-col-title">Current Payout</div>
            <div className="payout-col-value">₹{Number(game?.payout_amount || 0).toFixed(2)}</div>
          </div>

          <div className="text-center">
            <div className="payout-col-title">Multiplier</div>
            <div className="multiplier-badge-live">{Number(game?.current_multiplier || 1).toFixed(2)}X</div>
          </div>

          <div className="text-end">
            <div className="payout-col-title">50% Part Cashout</div>
            <div className="payout-col-value text-info">₹{partPayout}</div>
          </div>
        </div>

        <div className="bet-control-box">
          <div className="bet-label-row">
            <span className="bet-label-text">
              <i className="fa-solid fa-coins text-warning me-1"></i> Bet Amount (INR)
            </span>
            <span className="text-white-50 small" style={{ fontSize: '0.7rem' }}>
              Min: ₹{minBet} • Max: ₹{maxBet.toLocaleString('en-IN')}
            </span>
          </div>

          <div className="bet-input-row">
            <button type="button" disabled={isActive} className="bet-btn-step" onClick={() => setBetAmount(Math.max(minBet, Number(amount) - 5))}>
              -
            </button>
            <div className="bet-display-wrap">
              <input
                type="number"
                step="any"
                min={minBet}
                max={maxBet}
                className="bet-display-input"
                value={amountInput}
                disabled={isActive}
                onChange={(e) => {
                  setAmountInput(e.target.value);
                  const n = Number(e.target.value);
                  if (Number.isFinite(n)) setAmount(n);
                }}
                onBlur={() => {
                  const n = Math.max(minBet, Math.min(maxBet, Number(amountInput) || minBet));
                  setBetAmount(n);
                }}
              />
            </div>
            <button type="button" disabled={isActive} className="bet-btn-step" onClick={() => setBetAmount(Math.min(maxBet, Number(amount) + 5))}>
              +
            </button>
          </div>

          <div className="quick-presets-row">
            {[5, 10, 50, 100].map((v) => (
              <button key={v} type="button" disabled={isActive} className="btn-preset" onClick={() => setBetAmount(Math.max(minBet, Math.min(maxBet, v)))}>
                ₹{v}
              </button>
            ))}
            <button type="button" disabled={isActive} className="btn-preset" onClick={() => setBetAmount(Math.max(minBet, Math.floor((Number(amount) || minBet) / 2)))}>
              1/2
            </button>
            <button type="button" disabled={isActive} className="btn-preset" onClick={() => setBetAmount(Math.min(maxBet, (Number(amount) || minBet) * 2))}>
              2X
            </button>
          </div>
        </div>

        <div className="actions-bar">
          <button
            type="button"
            className="btn-action-side btn-cashout-full"
            onClick={handleCashout}
            disabled={!isActive || spinning || Number(game?.payout_amount || 0) <= 0}
          >
            <span className="side-btn-title">CASH OUT</span>
            <span className="side-btn-amount">₹{Number(game?.payout_amount || 0).toFixed(2)}</span>
          </button>

          <button
            type="button"
            className="spin-main-btn position-relative overflow-hidden"
            onMouseDown={startHoldSpin}
            onMouseUp={cancelHoldSpin}
            onTouchStart={startHoldSpin}
            onTouchEnd={cancelHoldSpin}
            disabled={spinning}
          >
            {holdPct > 0 && <div className="hold-progress-fill" style={{ width: `${holdPct}%` }}></div>}
            <i className={`fa-solid fa-arrows-spin spin-btn-icon ${spinning ? 'fa-spin' : ''}`}></i>
            <span className="spin-btn-text">{spinning ? 'SPINNING...' : isActive ? `SPIN RING ${currentRing}` : 'HOLD / SPIN'}</span>
          </button>

          <button
            type="button"
            className="btn-action-side btn-cashout-part"
            onClick={handlePartCashout}
            disabled={!isActive || spinning || !canPartCashout || Number(game?.payout_amount || 0) <= 0}
          >
            <span className="side-btn-title">50% PART</span>
            <span className="side-btn-amount">₹{partPayout}</span>
          </button>
        </div>

        {history.length > 0 && (
          <div className="mt-4">
            <h6 className="fw-bold text-white-50 small text-uppercase mb-2">Recent Vortex Spins</h6>
            <div className="table-responsive" style={{ maxHeight: '200px', overflowY: 'auto' }}>
              <table className="table table-dark table-sm align-middle mb-0" style={{ fontSize: '0.8rem' }}>
                <thead>
                  <tr className="text-secondary">
                    <th>Game ID</th>
                    <th>Bet</th>
                    <th>Mult</th>
                    <th className="text-end">Payout</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((h) => (
                    <tr key={h.game_id}>
                      <td className="font-monospace text-secondary">{String(h.game_id).slice(-6)}</td>
                      <td className="font-monospace">₹{Number(h.bet_amount).toFixed(2)}</td>
                      <td className="font-monospace text-warning">{Number(h.current_multiplier || 1).toFixed(2)}x</td>
                      <td className={`text-end font-monospace fw-bold ${h.status === 'cashed_out' ? 'text-success' : 'text-danger'}`}>
                        {h.status === 'cashed_out' ? `+₹${Number(h.win_amount).toFixed(2)}` : h.status}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {showRules && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.65)' }} onClick={() => setShowRules(false)}>
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content bg-dark text-white border-secondary rounded-4 p-3">
              <div className="modal-header border-secondary">
                <h5 className="modal-title fw-bold">
                  <i className="fa-solid fa-arrows-spin text-info me-2"></i>Vortex Wheel Rules
                </h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowRules(false)}></button>
              </div>
              <div className="modal-body small text-light" style={{ lineHeight: 1.7 }}>
                <ol className="ps-3 mb-0">
                  <li className="mb-2">
                    <strong>Start on Ring 1 (Water):</strong> Place a wager between ₹{minBet} and ₹{maxBet.toLocaleString('en-IN')} and hold or tap <strong>SPIN</strong>.
                  </li>
                  <li className="mb-2">
                    <strong>Climb the Rings:</strong> Landing on <strong>LEVEL UP</strong> unlocks Ring 2 (Earth) and Ring 3 (Fire) with payouts up to <strong>200X</strong>!
                  </li>
                  <li className="mb-2">
                    <strong>Full Cashout:</strong> Collect 100% of your accumulated payout anytime after reaching a multiplier above 1.00x.
                  </li>
                  <li className="mb-2">
                    <strong>50% Part Cashout:</strong> Lock half of your live payout into your wallet once per round and keep spinning for bigger rings.
                  </li>
                  <li className="mb-0">
                    <strong>Beware of BLAST:</strong> Landing on a red BLAST wedge resets your active multiplier pot and ends the round.
                  </li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
