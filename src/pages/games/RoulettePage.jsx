import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { GameMaintenanceBanner, RoundPlayersBadge, useGameActive } from '../../components/GameGuard';
import { useAuth } from '../../context/AuthContext';
import { ROULETTE_CSS } from '../../styles/rouletteCss';
import { apiFetch } from '../../utils/api';
import { playChipSound, playWheelTick, playWinChime } from '../../utils/sound';

const WHEEL_ORDER = [
  0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10,
  5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26,
];
const RED_NUMS = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];

const ROW_TOP = [3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36];
const ROW_MID = [2, 5, 8, 11, 14, 17, 20, 23, 26, 29, 32, 35];
const ROW_BOT = [1, 4, 7, 10, 13, 16, 19, 22, 25, 28, 31, 34];

const fmtChipBadge = (amt) => {
  const n = Number(amt || 0);
  if (n >= 1000) return `${Number((n / 1000).toFixed(1))}K`;
  return String(n);
};

export default function RoulettePage() {
  const { user, balance, setBalance } = useAuth();
  const canvasRef = useRef(null);
  const [status, setStatus] = useState(null);
  const [remaining, setRemaining] = useState(30);
  const [chip, setChip] = useState(10);
  const [pendingBets, setPendingBets] = useState([]);
  const [myBets, setMyBets] = useState([]);
  const [soundOn, setSoundOn] = useState(true);
  const [activeTab, setActiveTab] = useState('mybets');
  const [msg, setMsg] = useState(null);
  const [inactiveMsg, setInactiveMsg] = useState('');

  // Smooth 60fps wheel + ball animation state refs
  const animRef = useRef({
    wheelAngle: 0,
    ballAngle: -90,
    ballRadius: 130,
    spinning: false,
    spinStart: 0,
    spinDuration: 5800,
    startWheelAngle: 0,
    targetWheelAngle: 0,
    startBallAngle: -90,
    targetBallAngle: -90,
    lastResultRound: '',
    soundEnabled: true,
    lastTickStep: -1,
  });

  useEffect(() => {
    animRef.current.soundEnabled = soundOn;
  }, [soundOn]);

  const gameAllowed = useGameActive('roulette', Boolean(inactiveMsg));

  const triggerSpin = useCallback((roundId, winIdx) => {
    const a = animRef.current;
    if (a.lastResultRound === roundId) return;
    a.lastResultRound = roundId;
    const sliceDeg = 360 / 37;
    const pocketOffset = -(winIdx * sliceDeg);
    a.spinning = true;
    a.spinStart = performance.now();
    a.startWheelAngle = a.wheelAngle;
    a.targetWheelAngle = Math.ceil(a.wheelAngle / 360) * 360 + 360 * 3 + pocketOffset;
    a.startBallAngle = a.ballAngle;
    a.targetBallAngle = -90 - 360 * 6;
    a.lastTickStep = -1;
  }, []);

  const loadStatus = useCallback(async () => {
    const [sRes, mRes] = await Promise.all([
      apiFetch('/api/roulette/status'),
      user ? apiFetch('/api/roulette/my-bets') : Promise.resolve({ ok: false }),
    ]);
    if (sRes.status === 403 && sRes.data?.game_inactive) {
      setInactiveMsg(sRes.data.message || 'European Roulette is currently paused.');
      return;
    }
    if (sRes.ok && sRes.data.success) {
      setInactiveMsg('');
      const data = sRes.data;
      setStatus(data);
      setRemaining(data.remaining_seconds);
      if (user && typeof data.balance === 'number') setBalance(data.balance);
      if (data.current_winning) {
        const idx =
          data.current_winning.wheel_index ??
          Math.max(0, WHEEL_ORDER.indexOf(Number(data.current_winning.winning_number)));
        triggerSpin(data.round_id, idx);
      }
    }
    if (mRes.ok && mRes.data.success) setMyBets(mRes.data.bets || []);
  }, [setBalance, triggerSpin, user]);

  useEffect(() => {
    loadStatus();
    const poll = setInterval(loadStatus, 1500);
    return () => clearInterval(poll);
  }, [loadStatus]);

  useEffect(() => {
    const t = setInterval(() => setRemaining((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, []);

  // 60fps Canvas Loop (Wheel, Silver 4-Point Spindle, Orbiting Ivory Ball)
  useEffect(() => {
    let rafId = 0;
    const size = 290;
    const cx = size / 2;
    const cy = size / 2;
    const r = 132;
    const slice = (Math.PI * 2) / 37;

    const drawFrame = (now) => {
      const canvas = canvasRef.current;
      if (canvas) {
        if (canvas.width !== size) {
          canvas.width = size;
          canvas.height = size;
        }
        const ctx = canvas.getContext('2d');
        const a = animRef.current;

        if (a.spinning) {
          const t = Math.min(1, (now - a.spinStart) / a.spinDuration);
          const ease = 1 - Math.pow(1 - t, 3);
          a.wheelAngle = a.startWheelAngle + (a.targetWheelAngle - a.startWheelAngle) * ease;
          a.ballAngle = a.startBallAngle + (a.targetBallAngle - a.startBallAngle) * ease;
          a.ballRadius = t < 0.65 ? 128 : 128 - ((t - 0.65) / 0.35) * 26;

          const tickStep = Math.floor(Math.abs(a.ballAngle) / 30);
          if (tickStep !== a.lastTickStep && t < 0.92) {
            a.lastTickStep = tickStep;
            playWheelTick(a.soundEnabled, 880 - t * 240);
          }

          if (t >= 1) {
            a.spinning = false;
            a.wheelAngle = a.targetWheelAngle;
            a.ballRadius = 102;
            playWinChime(a.soundEnabled);
          }
        } else {
          a.wheelAngle += 0.16;
          a.ballRadius = 102;
        }

        ctx.clearRect(0, 0, size, size);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((a.wheelAngle * Math.PI) / 180);

        WHEEL_ORDER.forEach((num, i) => {
          const a1 = i * slice - Math.PI / 2 - slice / 2;
          const a2 = a1 + slice;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.arc(0, 0, r, a1, a2);
          ctx.closePath();
          ctx.fillStyle = num === 0 ? '#16a34a' : RED_NUMS.includes(num) ? '#dc2626' : '#0f172a';
          ctx.fill();
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 1;
          ctx.stroke();

          const mid = (a1 + a2) / 2;
          ctx.save();
          ctx.rotate(mid + Math.PI / 2);
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 9px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(String(num), 0, -r + 16);
          ctx.restore();
        });

        // Inner Wood Bowl & 4-Point Silver Spindle
        ctx.beginPath();
        ctx.arc(0, 0, 68, 0, Math.PI * 2);
        ctx.fillStyle = '#451a03';
        ctx.fill();
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 4;
        for (let sp = 0; sp < 4; sp += 1) {
          const spA = (sp * Math.PI) / 2;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(spA) * 44, Math.sin(spA) * 44);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.fillStyle = '#e2e8f0';
        ctx.fill();
        ctx.restore();

        // Ivory Orbiting Ball
        const ballRad = (a.ballAngle * Math.PI) / 180;
        const bx = cx + Math.cos(ballRad) * a.ballRadius;
        const by = cy + Math.sin(ballRad) * a.ballRadius;
        ctx.beginPath();
        ctx.arc(bx, by, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = '#ffffff';
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;

        // Top Reference Pointer
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.moveTo(cx, 12);
        ctx.lineTo(cx - 7, 0);
        ctx.lineTo(cx + 7, 0);
        ctx.closePath();
        ctx.fill();
      }
      rafId = requestAnimationFrame(drawFrame);
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const minBet = Number(status?.min_bet ?? 10);
  const maxBet = Number(status?.max_bet ?? 25000);

  const addBet = (type, value) => {
    if (status?.is_locked) {
      setMsg({ type: 'error', text: 'Betting is closed while the wheel is spinning!' });
      return;
    }
    playChipSound(soundOn);
    setPendingBets((prev) => {
      const idx = prev.findIndex((b) => b.type === type && String(b.value) === String(value));
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], amount: Math.min(maxBet, copy[idx].amount + chip) };
        return copy;
      }
      return [...prev, { type, value, amount: chip }];
    });
  };

  const getSpotAmount = (type, value) => {
    const found = pendingBets.find((b) => b.type === type && String(b.value) === String(value));
    return found ? found.amount : 0;
  };

  const confirmBets = async () => {
    if (!user) {
      setMsg({ type: 'error', text: 'Please login first.' });
      return;
    }
    if (!pendingBets.length) return;
    if (totalStake < minBet || totalStake > maxBet) {
      setMsg({ type: 'error', text: `Total bet must be between ₹${minBet} and ₹${maxBet}.` });
      return;
    }
    const { ok, data } = await apiFetch('/api/roulette/place-bet', {
      method: 'POST',
      body: JSON.stringify({ bets: pendingBets }),
    });
    setMsg({ type: ok && data.success ? 'success' : 'error', text: data.message });
    if (ok && data.success) {
      playWinChime(soundOn);
      setBalance(data.new_balance);
      setPendingBets([]);
      loadStatus();
    }
  };

  if (!gameAllowed) {
    return <GameMaintenanceBanner gameName="European Roulette 36x" message={inactiveMsg} />;
  }

  const totalStake = pendingBets.reduce((s, b) => s + b.amount, 0);
  const redOdds = status?.red_multiplier || 5;
  const blackOdds = status?.black_multiplier || 7;
  const recentHist = status?.history || status?.recent_history || [];
  const totalHist = Math.max(1, recentHist.length);
  const redPct = recentHist.length ? Math.round((recentHist.filter((h) => h.winning_color === 'red').length / totalHist) * 100) : 48;
  const blackPct = recentHist.length ? Math.round((recentHist.filter((h) => h.winning_color === 'black').length / totalHist) * 100) : 49;
  const greenPct = Math.max(0, 100 - redPct - blackPct);

  const phaseLabel =
    status?.phase === 'result'
      ? 'RESULT:'
      : status?.phase === 'spinning' || status?.is_locked
      ? 'SPINNING:'
      : 'BETS OPEN:';

  const winColor = String(status?.current_winning?.winning_color || 'green').toLowerCase();
  const winBadgeClass = winColor === 'red' ? 'bg-danger' : winColor === 'black' ? 'bg-dark border border-secondary' : 'bg-success';

  const renderNumberSpot = (n) => {
    const isRed = RED_NUMS.includes(n);
    const amt = getSpotAmount('straight', n);
    return (
      <div
        key={n}
        className={`num-spot ${isRed ? 'red' : 'black'}`}
        onClick={() => addBet('straight', n)}
      >
        <span>{n}</span>
        <span className="badge bg-dark bg-opacity-50 text-warning px-1 py-0" style={{ fontSize: '0.58rem', marginTop: '-2px' }}>
          {isRed ? redOdds : blackOdds}x
        </span>
        {amt > 0 ? <span className="chip-badge">{fmtChipBadge(amt)}</span> : null}
      </div>
    );
  };

  return (
    <div className="container-xl py-3">
      <style>{ROULETTE_CSS}</style>

      <div className="rl-container">
        {/* Top Status Bar */}
        <div className="rl-topbar d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
          <div className="d-flex align-items-center gap-2">
            <span className="badge bg-dark border border-secondary text-warning">
              <i className="fa-solid fa-dharmachakra me-1"></i> European Roulette
            </span>
            <span className="rl-round-badge">{status?.round_id || '---'}</span>
            <span className="badge bg-dark border border-secondary text-secondary small d-none d-sm-inline-block">
              <i className="fa-solid fa-shield-halved text-success me-1"></i> Provably Fair SHA-256
            </span>
            <RoundPlayersBadge gameKey="roulette" roundId={status?.round_id || ''} />
          </div>

          <div className="d-flex align-items-center gap-3">
            <div className="rl-timer-pill">
              <span className="text-secondary small text-uppercase">{phaseLabel}</span>
              <span className={`rl-timer-val ${status?.is_locked ? 'warning' : ''}`}>{remaining}s</span>
            </div>
            <button type="button" className="btn btn-sm text-secondary p-0" onClick={() => setSoundOn((s) => !s)} title="Sound On/Off">
              <i className={`fa-solid fs-5 ${soundOn ? 'fa-volume-high text-warning' : 'fa-volume-xmark text-secondary'}`}></i>
            </button>
          </div>
        </div>

        {/* Recent Winning Numbers Strip + Color Distribution */}
        <div className="p-2 mb-3 rounded-3 d-flex align-items-center justify-content-between flex-wrap gap-3" style={{ background: 'rgba(13, 22, 48, 0.7)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="d-flex align-items-center gap-2 flex-fill">
            <div className="text-secondary small fw-bold text-uppercase d-none d-md-block" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>
              <i className="fa-solid fa-clock-rotate-left me-1 text-warning"></i> Recent:
            </div>
            <div className="recent-strip flex-fill">
              {recentHist.length === 0 ? (
                <span className="text-secondary small">Waiting for first spin result...</span>
              ) : (
                recentHist.map((rh) => (
                  <div key={rh.round_id} className={`num-pill ${rh.winning_color}`} title={`Round ${rh.round_id}`}>
                    {rh.winning_number}
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="d-flex align-items-center gap-2 small font-monospace flex-shrink-0">
            <span className="badge bg-danger bg-opacity-75">R: {redPct}%</span>
            <span className="badge bg-dark border border-secondary">B: {blackPct}%</span>
            <span className="badge bg-success bg-opacity-75">G: {greenPct}%</span>
          </div>
        </div>

        {msg ? (
          <div className={`alert ${msg.type === 'success' ? 'alert-success' : 'alert-danger'} rounded-4 py-2 px-3 small mb-3 d-flex justify-content-between align-items-center`}>
            <span>{msg.text}</span>
            <button type="button" className="btn-close btn-sm" onClick={() => setMsg(null)}></button>
          </div>
        ) : null}

        {/* MAIN ARENA GRID */}
        <div className="row g-4 align-items-start">
          {/* LEFT COLUMN: 3D Wheel Stage & HUD */}
          <div className="col-12 col-lg-5 col-xl-4 text-center">
            <div className="rl-cabinet p-4">
              <div className="wheel-stage-container">
                <div className="wheel-outer-wood">
                  <canvas id="rouletteCanvas" ref={canvasRef} width="290" height="290"></canvas>
                </div>

                {status?.current_winning ? (
                  <div className="win-reveal-card show">
                    <div className="text-uppercase small fw-bold text-secondary">WINNING NUMBER</div>
                    <div className="display-3 fw-bold font-monospace my-1 text-white">{status.current_winning.winning_number}</div>
                    <div className={`badge ${winBadgeClass} fs-6 px-3 py-1`}>{winColor.toUpperCase()}</div>
                  </div>
                ) : null}
              </div>

              <div className="d-flex align-items-center justify-content-between p-2 mt-4 rounded-3" style={{ background: '#090f20', border: '1px solid var(--rl-border)' }}>
                <div>
                  <span className="text-secondary small">Balance:</span>
                  <span className="fw-bold font-monospace text-info fs-6 ms-1">₹{Number(balance || 0).toFixed(2)}</span>
                </div>
                <div>
                  <span className="text-secondary small">Current Stake:</span>
                  <span className="fw-bold font-monospace text-warning fs-6 ms-1">₹{totalStake}</span>
                </div>
              </div>

              <div
                className="mt-3 py-2 px-3 rounded-pill text-center font-monospace fw-bold"
                style={{
                  background: status?.is_locked ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                  border: `1px solid ${status?.is_locked ? 'rgba(239, 68, 68, 0.4)' : 'rgba(16, 185, 129, 0.4)'}`,
                  color: status?.is_locked ? '#f87171' : '#34d399',
                  fontSize: '0.85rem',
                }}
              >
                <i className={`fa-solid ${status?.is_locked ? 'fa-lock' : 'fa-circle-check'} me-1`}></i>
                {status?.phase === 'result'
                  ? 'ROUND SETTLED'
                  : status?.is_locked
                  ? 'SPINNING WHEEL...'
                  : 'PLACE YOUR BETS'}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Green Felt Betting Grid & Chips Tray */}
          <div className="col-12 col-lg-7 col-xl-8">
            <div className="rl-cabinet p-3">
              <div className="d-flex flex-wrap align-items-center justify-content-between px-3 py-2 mb-2 rounded-3 bg-dark bg-opacity-75 border border-secondary border-opacity-25" style={{ fontSize: '0.8rem' }}>
                <span className="text-success fw-bold">
                  <i className="fa-solid fa-circle me-1"></i>0 (Green): <span className="text-warning">36x</span> Payout
                </span>
                <span className="text-danger fw-bold">
                  <i className="fa-solid fa-circle me-1"></i>Red Numbers: <span className="text-warning">{redOdds}x</span> Payout
                </span>
                <span className="text-light fw-bold">
                  <i className="fa-solid fa-circle text-secondary me-1"></i>Black Numbers: <span className="text-warning">{blackOdds}x</span> Payout
                </span>
              </div>

              <div className="felt-board">
                <div className="roulette-grid">
                  <div className="zero-spot" onClick={() => addBet('straight', 0)}>
                    <span className="fw-bold text-white fs-4 font-monospace">0</span>
                    <span className="badge bg-dark text-warning p-1" style={{ fontSize: '0.6rem' }}>36x</span>
                    {getSpotAmount('straight', 0) > 0 ? <span className="chip-badge">{fmtChipBadge(getSpotAmount('straight', 0))}</span> : null}
                  </div>

                  {ROW_TOP.map(renderNumberSpot)}
                  <div className="col-spot" onClick={() => addBet('col3', 'col3')}>
                    <span>2:1</span>
                    {getSpotAmount('col3', 'col3') > 0 ? <span className="chip-badge">{fmtChipBadge(getSpotAmount('col3', 'col3'))}</span> : null}
                  </div>

                  {ROW_MID.map(renderNumberSpot)}
                  <div className="col-spot" onClick={() => addBet('col2', 'col2')}>
                    <span>2:1</span>
                    {getSpotAmount('col2', 'col2') > 0 ? <span className="chip-badge">{fmtChipBadge(getSpotAmount('col2', 'col2'))}</span> : null}
                  </div>

                  {ROW_BOT.map(renderNumberSpot)}
                  <div className="col-spot" onClick={() => addBet('col1', 'col1')}>
                    <span>2:1</span>
                    {getSpotAmount('col1', 'col1') > 0 ? <span className="chip-badge">{fmtChipBadge(getSpotAmount('col1', 'col1'))}</span> : null}
                  </div>
                </div>

                {/* Dozens */}
                <div className="outside-grid-dozens">
                  <div></div>
                  {[
                    { type: 'dozen1', label: '1st 12 (3x)' },
                    { type: 'dozen2', label: '2nd 12 (3x)' },
                    { type: 'dozen3', label: '3rd 12 (3x)' },
                  ].map((d) => (
                    <div key={d.type} className="outside-spot" onClick={() => addBet(d.type, d.type)}>
                      <span>{d.label}</span>
                      {getSpotAmount(d.type, d.type) > 0 ? <span className="chip-badge">{fmtChipBadge(getSpotAmount(d.type, d.type))}</span> : null}
                    </div>
                  ))}
                  <div></div>
                </div>

                {/* Outside Simple */}
                <div className="outside-grid-simple">
                  <div></div>
                  {[
                    { type: 'low', label: '1 to 18', cls: '' },
                    { type: 'even', label: 'EVEN', cls: '' },
                    { type: 'red', label: `RED 🔴 (${redOdds}x)`, cls: 'red-box' },
                    { type: 'black', label: `BLACK ⚫ (${blackOdds}x)`, cls: 'black-box' },
                    { type: 'odd', label: 'ODD', cls: '' },
                    { type: 'high', label: '19 to 36', cls: '' },
                  ].map((o) => (
                    <div key={o.type} className={`outside-spot ${o.cls}`} onClick={() => addBet(o.type, o.type)}>
                      <span>{o.label}</span>
                      {getSpotAmount(o.type, o.type) > 0 ? <span className="chip-badge">{fmtChipBadge(getSpotAmount(o.type, o.type))}</span> : null}
                    </div>
                  ))}
                  <div></div>
                </div>
              </div>

              <div className="chip-tray mt-3">
                <span className="text-secondary small fw-bold me-2">CHIP VALUE (₹{minBet}–₹{maxBet}):</span>
                {[
                  { val: 10, cls: 'chip-10', lbl: '10' },
                  { val: 50, cls: 'chip-50', lbl: '50' },
                  { val: 100, cls: 'chip-100', lbl: '100' },
                  { val: 500, cls: 'chip-500', lbl: '500' },
                  { val: 1000, cls: 'chip-1000', lbl: '1K' },
                  { val: 5000, cls: 'chip-5000', lbl: '5K' },
                ].map((c) => (
                  <div
                    key={c.val}
                    className={`casino-chip ${c.cls} ${chip === c.val ? 'active' : ''}`}
                    onClick={() => {
                      playChipSound(soundOn);
                      setChip(c.val);
                    }}
                  >
                    {c.lbl}
                  </div>
                ))}
              </div>

              <div className="actions-bar mt-2 pt-2 border-top border-secondary border-opacity-25">
                <div className="d-flex align-items-center gap-2">
                  <button type="button" className="btn btn-outline-danger btn-action-custom" onClick={() => setPendingBets([])}>
                    <i className="fa-solid fa-trash-can"></i> Clear
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-warning btn-action-custom"
                    onClick={() =>
                      setPendingBets((prev) =>
                        prev.map((b) => ({ ...b, amount: Math.min(maxBet, b.amount * 2) }))
                      )
                    }
                  >
                    <i className="fa-solid fa-angles-up"></i> 2X Double
                  </button>
                </div>
                <button
                  type="button"
                  disabled={!pendingBets.length || status?.is_locked}
                  className="btn btn-confirm-bets btn-action-custom px-4"
                  onClick={confirmBets}
                >
                  <i className="fa-solid fa-check-double"></i> CONFIRM BETS (₹{totalStake})
                </button>
              </div>
            </div>

            <div className="rl-cabinet mt-3 p-3">
              <ul className="nav nav-pills p-1 bg-dark bg-opacity-75 rounded-pill border border-secondary border-opacity-50 mb-3">
                <li className="nav-item">
                  <button
                    type="button"
                    className={`nav-link fw-bold py-1 px-3 rounded-pill ${activeTab === 'mybets' ? 'active text-light' : 'text-secondary'}`}
                    onClick={() => setActiveTab('mybets')}
                  >
                    <i className="fa-solid fa-receipt me-1"></i> My Bets History
                  </button>
                </li>
                <li className="nav-item">
                  <button
                    type="button"
                    className={`nav-link fw-bold py-1 px-3 rounded-pill ${activeTab === 'rules' ? 'active text-light' : 'text-secondary'}`}
                    onClick={() => setActiveTab('rules')}
                  >
                    <i className="fa-solid fa-book-open me-1"></i> Paytable &amp; Rules
                  </button>
                </li>
              </ul>

              {activeTab === 'mybets' ? (
                <div className="table-responsive rounded-3" style={{ maxHeight: '260px', overflowY: 'auto' }}>
                  <table className="table table-dark table-hover table-sm align-middle mb-0" style={{ fontSize: '0.85rem' }}>
                    <thead className="sticky-top bg-dark">
                      <tr className="text-secondary small text-uppercase">
                        <th>Round</th>
                        <th>Type</th>
                        <th>Value</th>
                        <th>Odds</th>
                        <th>Bet</th>
                        <th className="text-end">Payout</th>
                      </tr>
                    </thead>
                    <tbody>
                      {!user ? (
                        <tr>
                          <td colSpan={6} className="text-center text-secondary py-3">
                            Please <Link to="/login" className="text-warning fw-bold">Login</Link> to view bets.
                          </td>
                        </tr>
                      ) : myBets.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="text-center text-secondary py-3">No bets placed yet.</td>
                        </tr>
                      ) : (
                        myBets.map((mb) => (
                          <tr key={mb.id}>
                            <td className="font-monospace text-secondary">{String(mb.round_id).slice(-6)}</td>
                            <td><span className="badge bg-secondary text-uppercase">{mb.bet_type}</span></td>
                            <td className="font-monospace text-warning fw-bold">{mb.bet_value}</td>
                            <td className="font-monospace text-info">{Number(mb.odds || 0).toFixed(1)}x</td>
                            <td className="font-monospace text-light">₹{Number(mb.bet_amount).toFixed(2)}</td>
                            <td className={`text-end font-monospace fw-bold ${mb.status === 'won' ? 'text-success' : mb.status === 'lost' ? 'text-danger' : 'text-warning'}`}>
                              {mb.status === 'won' ? `+₹${Number(mb.win_amount).toFixed(2)}` : mb.status === 'lost' ? '₹0.00' : 'PENDING'}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="row g-2 text-secondary small">
                  <div className="col-md-6">
                    <div className="p-2 rounded bg-dark border border-secondary border-opacity-25">
                      <div className="fw-bold text-warning mb-1">Inside Bets:</div>
                      <div>• <strong>0 (Green)</strong>: 36x Payout</div>
                      <div>• <strong>Red Single #</strong>: {redOdds}x Payout</div>
                      <div>• <strong>Black Single #</strong>: {blackOdds}x Payout</div>
                      <div>• <strong>Split Bet (2 #s)</strong>: 18x Payout</div>
                      <div>• <strong>Corner Bet (4 #s)</strong>: 9x Payout</div>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="p-2 rounded bg-dark border border-secondary border-opacity-25">
                      <div className="fw-bold text-success mb-1">Outside Bets:</div>
                      <div>• <strong>Even / Odd / Low / High</strong>: 2x Payout</div>
                      <div>• <strong>Dozens &amp; Columns</strong>: 3x Payout</div>
                      <div>• <strong>Red / Black</strong>: {redOdds}x / {blackOdds}x</div>
                    </div>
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
