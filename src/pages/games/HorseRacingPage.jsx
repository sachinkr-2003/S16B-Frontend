import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { GameMaintenanceBanner, RoundPlayersBadge, useGameActive } from '../../components/GameGuard';
import { useAuth } from '../../context/AuthContext';
import { HORSE_RACING_CSS } from '../../styles/horseRacingCss';
import { apiFetch } from '../../utils/api';
import { playBugleFanfare, playChipSound, playHoofTick, playWinChime } from '../../utils/sound';

export default function HorseRacingPage() {
  const { user, balance, setBalance } = useAuth();
  const canvasRef = useRef(null);
  const [status, setStatus] = useState(null);
  const [remaining, setRemaining] = useState(60);
  const [chip, setChip] = useState(10);
  const [slip, setSlip] = useState([]);
  const [serverMyBets, setServerMyBets] = useState([]);
  const [activeTab, setActiveTab] = useState('myBets');
  const [soundOn, setSoundOn] = useState(true);
  const [dismissedPodiumRound, setDismissedPodiumRound] = useState('');
  const [msg, setMsg] = useState(null);
  const [inactiveMsg, setInactiveMsg] = useState('');

  const animRef = useRef({
    horses: [],
    race: null,
    isLocked: false,
    raceStartAt: 0,
    raceDurationMs: 12000,
    lastLockedRound: '',
    lastTick: 0,
    soundEnabled: true,
    dust: [],
  });

  useEffect(() => {
    animRef.current.soundEnabled = soundOn;
  }, [soundOn]);

  const gameAllowed = useGameActive('horse_racing', Boolean(inactiveMsg));

  const loadMyBets = useCallback(async () => {
    if (!user) return;
    const { ok, data } = await apiFetch('/api/horse-racing/my-bets');
    if (ok && data.success) setServerMyBets(data.bets || []);
  }, [user]);

  const loadStatus = useCallback(async () => {
    const { ok, status: code, data } = await apiFetch('/api/horse-racing/status');
    if (code === 403 && data?.game_inactive) {
      setInactiveMsg(data.message || 'Horse Racing Derby is currently paused.');
      return;
    }
    if (ok && data.success) {
      setInactiveMsg('');
      setStatus(data);
      setRemaining(data.remaining_seconds);
      if (user && typeof data.balance === 'number') setBalance(data.balance);

      const a = animRef.current;
      a.horses = data.horses || [];
      a.race = data.active_race || null;
      a.isLocked = Boolean(data.is_locked);
      a.raceDurationMs = Math.max(8, Number(data.racing_countdown || 15) - 2) * 1000;
      if (data.is_locked && a.lastLockedRound !== data.round_id) {
        a.lastLockedRound = data.round_id;
        a.raceStartAt = performance.now();
        a.dust = [];
        playBugleFanfare(a.soundEnabled);
      }
      if (!data.is_locked) {
        a.raceStartAt = 0;
      }
    }
  }, [setBalance, user]);

  useEffect(() => {
    loadStatus();
    loadMyBets();
    const poll = setInterval(() => {
      loadStatus();
      loadMyBets();
    }, 1500);
    return () => clearInterval(poll);
  }, [loadMyBets, loadStatus]);

  useEffect(() => {
    const t = setInterval(() => setRemaining((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, []);

  // 60fps Interactive Thoroughbred Canvas Loop
  useEffect(() => {
    let rafId = 0;

    const drawHorseVector = (ctx, x, y, silkColor, coatColor, gallopPhase) => {
      ctx.save();
      ctx.translate(x, y + Math.sin(gallopPhase * 2) * 2.2);

      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.ellipse(0, 14, 18, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Animated Legs
      const stride = Math.sin(gallopPhase) * 9;
      ctx.strokeStyle = coatColor || '#78350f';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-10, 4);
      ctx.lineTo(-14 - stride, 13);
      ctx.moveTo(8, 4);
      ctx.lineTo(14 + stride, 13);
      ctx.stroke();

      // Body + Neck + Head
      ctx.fillStyle = coatColor || '#78350f';
      ctx.beginPath();
      ctx.ellipse(0, 0, 17, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(10, -3);
      ctx.lineTo(19, -11);
      ctx.lineTo(25, -8);
      ctx.lineTo(17, 1);
      ctx.closePath();
      ctx.fill();

      // Jockey Silk Jacket + Helmet
      ctx.fillStyle = silkColor || '#f59e0b';
      ctx.beginPath();
      ctx.ellipse(1, -8, 6, 5, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(5, -13, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();

      ctx.restore();
    };

    const render = (now) => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        const w = canvas.width;
        const h = canvas.height;
        const a = animRef.current;
        const list = a.horses || [];

        ctx.clearRect(0, 0, w, h);

        // Rich Turf Gradient
        const turf = ctx.createLinearGradient(0, 0, 0, h);
        turf.addColorStop(0, '#072a19');
        turf.addColorStop(0.5, '#0c4026');
        turf.addColorStop(1, '#052214');
        ctx.fillStyle = turf;
        ctx.fillRect(0, 0, w, h);

        // Distance Markers (250m, 500m, 750m)
        const startX = 68;
        const finishX = w - 95;
        const trackSpan = finishX - startX;
        ['250m', '500m', '750m'].forEach((lbl, idx) => {
          const mx = startX + ((idx + 1) / 4) * trackSpan;
          ctx.strokeStyle = 'rgba(255,255,255,0.16)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(mx, 28);
          ctx.lineTo(mx, h - 20);
          ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,0.45)';
          ctx.font = 'bold 11px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(lbl, mx, 42);
        });

        // Checkered Finish Line
        for (let y = 26; y < h - 20; y += 12) {
          ctx.fillStyle = Math.floor(y / 12) % 2 === 0 ? '#ffffff' : '#111827';
          ctx.fillRect(finishX, y, 8, 12);
        }

        // Top & bottom rails
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(0, 24, w, 4);
        ctx.fillRect(0, h - 20, w, 4);

        const raceProg = a.isLocked && a.raceStartAt > 0
          ? Math.min(1, (now - a.raceStartAt) / a.raceDurationMs)
          : 0;

        if (a.isLocked && raceProg > 0 && raceProg < 0.99 && now - a.lastTick > 210) {
          a.lastTick = now;
          playHoofTick(a.soundEnabled);
        }

        const laneH = (h - 56) / Math.max(1, list.length || 6);
        const livePositions = [];

        list.forEach((horse, idx) => {
          const y = 32 + idx * laneH;
          const hy = y + laneH / 2;

          // Gate Stall Box G1..G6
          ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
          ctx.strokeStyle = horse.silk_color || '#f59e0b';
          ctx.lineWidth = 1.5;
          ctx.fillRect(10, hy - 14, 38, 28);
          ctx.strokeRect(10, hy - 14, 38, 28);
          ctx.fillStyle = '#f8fafc';
          ctx.font = 'bold 11px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`G${horse.gate}`, 29, hy + 4);

          ctx.strokeStyle = 'rgba(255,255,255,0.08)';
          ctx.setLineDash([8, 8]);
          ctx.beginPath();
          ctx.moveTo(48, y + laneH);
          ctx.lineTo(w, y + laneH);
          ctx.stroke();
          ctx.setLineDash([]);

          let pct = 0;
          if (a.isLocked && a.race?.waypoints?.[horse.id]) {
            const wps = [0, ...a.race.waypoints[horse.id]];
            const scaled = raceProg * (wps.length - 1);
            const i0 = Math.floor(scaled);
            const i1 = Math.min(wps.length - 1, i0 + 1);
            const frac = scaled - i0;
            pct = Number(wps[i0]) + (Number(wps[i1]) - Number(wps[i0])) * frac;
          }

          const hx = startX + (pct / 100) * (finishX - startX);
          livePositions.push({ horse, pct, hx, hy });

          if (a.isLocked && raceProg < 1 && Math.random() < 0.35) {
            a.dust.push({ x: hx - 16, y: hy + 10, vx: -1.6 - Math.random(), alpha: 0.7 });
          }

          const gallopPhase = a.isLocked && raceProg < 1 ? now / 55 + idx : idx;
          drawHorseVector(ctx, hx, hy, horse.silk_color, horse.coat_color, gallopPhase);

          ctx.fillStyle = '#f8fafc';
          ctx.font = 'bold 12px monospace';
          ctx.textAlign = 'left';
          ctx.fillText(`#${horse.gate} ${horse.name}`, hx + 28, hy + 3);
        });

        // Dust Particles
        a.dust = a.dust.filter((d) => d.alpha > 0.05).slice(-60);
        a.dust.forEach((d) => {
          d.x += d.vx;
          d.alpha *= 0.92;
          ctx.fillStyle = `rgba(217, 179, 130, ${d.alpha})`;
          ctx.beginPath();
          ctx.arc(d.x, d.y, 3, 0, Math.PI * 2);
          ctx.fill();
        });

        // Rank order + Floating Top 3 Badges & Broadcast HUD
        const sorted = [...livePositions].sort((p, q) => q.pct - p.pct);
        if (a.isLocked && sorted.length >= 3) {
          ctx.fillStyle = 'rgba(2, 6, 23, 0.8)';
          ctx.fillRect(w / 2 - 220, 4, 440, 20);
          ctx.fillStyle = '#fbbf24';
          ctx.font = 'bold 11px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(
            `LIVE ORDER: 1st #${sorted[0].horse.gate} ${sorted[0].horse.name} | 2nd #${sorted[1].horse.gate} | 3rd #${sorted[2].horse.gate}`,
            w / 2,
            18
          );
          sorted.slice(0, 3).forEach((item, rIdx) => {
            const medal = rIdx === 0 ? '👑1st' : rIdx === 1 ? '🥈2nd' : '🥉3rd';
            ctx.fillStyle = rIdx === 0 ? '#fde047' : '#e2e8f0';
            ctx.font = 'bold 10px sans-serif';
            ctx.fillText(medal, item.hx, item.hy - 18);
          });
        }
      }
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const minBet = Number(status?.min_bet ?? 10);
  const maxBet = Number(status?.max_bet ?? 25000);

  const addBet = (horse, betType) => {
    if (status?.is_locked) {
      setMsg({ type: 'error', text: 'Race in progress — betting is locked!' });
      return;
    }
    playChipSound(soundOn);
    setSlip((prev) => {
      const existing = prev.find((b) => b.horse_id === horse.id && b.bet_type === betType);
      if (existing) {
        return prev.map((b) =>
          b.horse_id === horse.id && b.bet_type === betType
            ? { ...b, amount: Math.min(maxBet, b.amount + chip) }
            : b
        );
      }
      return [...prev, { horse_id: horse.id, horse_name: horse.name, bet_type: betType, odds: horse[`${betType}_odds`], amount: chip }];
    });
  };

  const confirmBets = async () => {
    if (!user) {
      setMsg({ type: 'error', text: 'Please login first.' });
      return;
    }
    if (status?.is_locked) {
      setMsg({ type: 'error', text: 'Race is locked! Wait for the next race.' });
      return;
    }
    if (!slip.length) return;
    if (totalStake < minBet || totalStake > maxBet) {
      setMsg({ type: 'error', text: `Total stake must be between ₹${minBet} and ₹${maxBet}.` });
      return;
    }
    const { ok, data } = await apiFetch('/api/horse-racing/place-bet', {
      method: 'POST',
      body: JSON.stringify({ bets: slip }),
    });
    setMsg({ type: ok && data.success ? 'success' : 'error', text: data.message });
    if (ok && data.success) {
      playWinChime(soundOn);
      setBalance(data.new_balance);
      setSlip([]);
      loadStatus();
      loadMyBets();
    }
  };

  if (!gameAllowed) {
    return <GameMaintenanceBanner gameName="Horse Racing Derby" message={inactiveMsg} />;
  }

  const horses = status?.horses || [];
  const race = status?.active_race;
  const gateStats = status?.gate_stats || [];
  const getSpotAmount = (horseId, type) => {
    const found = slip.find((b) => b.horse_id === horseId && b.bet_type === type);
    return found ? found.amount : 0;
  };
  const totalStake = slip.reduce((s, b) => s + b.amount, 0);
  const recentHistory = status?.history || status?.recent_history || [];
  const showPodium = Boolean(
    race?.winner_horse_id &&
      status?.is_locked &&
      remaining <= 3 &&
      dismissedPodiumRound !== status?.round_id
  );
  const horseById = (hid) => horses.find((h) => h.id === hid);
  const roundUserWinnings = (status?.my_bets || []).reduce((s, b) => s + Number(b.win_amount || 0), 0);

  return (
    <div className="derby-container px-2 px-md-3 py-3">
      <style>{HORSE_RACING_CSS}</style>

      {/* Top Bar */}
      <div className="derby-card p-3 mb-3 d-flex align-items-center justify-content-between gap-2 shadow-lg derby-top-header">
        <div className="d-flex align-items-center gap-3 header-brand">
          <div
            className="rounded-circle p-2 bg-warning bg-opacity-10 text-warning border border-warning border-opacity-25 fs-4 brand-icon"
            style={{ width: '48px', height: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            🏇
          </div>
          <div>
            <div className="d-flex align-items-center gap-2">
              <h1 className="h4 mb-0 fw-black text-warning">CHAMPION DERBY LIVE</h1>
              <span className="badge bg-success bg-opacity-25 text-success border border-success border-opacity-50 small d-none d-sm-inline">
                1000m Turf
              </span>
              <RoundPlayersBadge gameKey="horse_racing" roundId={status?.round_id || ''} />
            </div>
            <small className="text-white-50">Synchronized Rapid Derby • Min ₹{minBet} / Max ₹{maxBet.toLocaleString('en-IN')}</small>
          </div>
        </div>

        <div className="d-flex align-items-center gap-2 header-right">
          <button
            type="button"
            className="btn btn-dark border border-secondary rounded-circle p-1"
            onClick={() => setSoundOn((s) => !s)}
            style={{ width: '34px', height: '34px', flexShrink: 0 }}
          >
            <i className={`fa-solid ${soundOn ? 'fa-volume-high text-warning' : 'fa-volume-xmark text-secondary'}`}></i>
          </button>

          <div className="text-end round-info">
            <span className="text-white-50 d-block" style={{ fontSize: '0.6rem' }}>ROUND</span>
            <span id="roundIdBadge" className="badge bg-dark border border-warning text-warning fw-bold font-monospace" style={{ fontSize: '0.72rem' }}>
              {status?.round_id || '---'}
            </span>
          </div>

          <div className="text-end round-info">
            <span className="text-white-50 d-block" style={{ fontSize: '0.6rem' }}>TIME</span>
            <span id="roundTimerBadge" className="badge bg-danger fw-bold px-2 py-1 font-monospace shadow" style={{ fontSize: '0.85rem' }}>
              {remaining}s
            </span>
          </div>

          <div className="text-end ps-2 border-start border-secondary wallet-info">
            <span className="text-white-50 d-block" style={{ fontSize: '0.6rem' }}>BALANCE</span>
            <div className="d-flex align-items-center gap-1">
              <span className="fw-black text-warning font-monospace" style={{ fontSize: '0.9rem', whiteSpace: 'nowrap' }}>
                ₹{Number(balance || 0).toFixed(2)}
              </span>
              <Link to="/wallet/deposit" className="btn btn-warning btn-sm rounded-pill px-2 py-0 fw-bold d-none d-sm-inline" style={{ fontSize: '0.7rem' }}>
                +ADD
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Marquee Ticker */}
      <div className="marquee-wrapper p-2 mb-3">
        <div className="marquee-inner">
          {(recentHistory.length ? recentHistory : [{ round_id: 'LIVE', winner_horse_id: 1, second_horse_id: 3, third_horse_id: 5 }]).map((rh, i) => (
            <div key={i} className="d-inline-flex align-items-center gap-2 mx-3 font-monospace small">
              <span className="text-white-50">#{rh.round_id}:</span>
              <span className="badge bg-warning text-dark fw-bold">1st: Runner #{rh.winner_horse_id}</span>
              {rh.second_horse_id ? <span className="badge bg-secondary text-white">2nd: #{rh.second_horse_id}</span> : null}
              {rh.third_horse_id ? <span className="badge bg-dark text-white-50 border">3rd: #{rh.third_horse_id}</span> : null}
              <span className="text-white-50 ms-1">•</span>
            </div>
          ))}
        </div>
      </div>

      {msg ? (
        <div className={`alert ${msg.type === 'success' ? 'alert-success' : 'alert-danger'} rounded-4 py-2 px-3 small mb-3 d-flex justify-content-between align-items-center`}>
          <span>{msg.text}</span>
          <button type="button" className="btn-close btn-sm" onClick={() => setMsg(null)}></button>
        </div>
      ) : null}

      {/* Live Racetrack Viewport Canvas */}
      <div className="track-viewport-card mb-3 shadow-2xl">
        <canvas ref={canvasRef} id="raceCanvas" width="1200" height="420"></canvas>

        {showPodium && (
          <div className="podium-modal-overlay show">
            <div className="podium-box">
              <div className="fs-1 mb-2">🏆</div>
              <h3 className="fw-black text-warning mb-1">RACE FINISHED!</h3>
              <div className="text-white-50 small mb-3">Round #{status?.round_id}</div>
              <div className="d-flex justify-content-center align-items-end gap-3 mb-3">
                <div className="text-center" style={{ width: '95px' }}>
                  <div className="p-2 rounded-top bg-secondary text-white fw-bold mb-1">
                    <div className="small text-uppercase">2nd</div>
                    <div className="fs-5 fw-black">#{race.second_horse_id || '-'}</div>
                    <div className="small text-truncate">{horseById(race.second_horse_id)?.name || ''}</div>
                  </div>
                </div>
                <div className="text-center" style={{ width: '125px' }}>
                  <div className="p-2 rounded-top bg-warning text-dark fw-bold mb-1 shadow-lg">
                    <div className="small fw-black text-uppercase">👑 WINNER</div>
                    <div className="fs-3 fw-black">#{race.winner_horse_id}</div>
                    <div className="small text-truncate fw-bold">{horseById(race.winner_horse_id)?.name || ''}</div>
                  </div>
                </div>
                <div className="text-center" style={{ width: '95px' }}>
                  <div className="p-2 rounded-top bg-dark text-white-50 border border-secondary fw-bold mb-1">
                    <div className="small text-uppercase">3rd</div>
                    <div className="fs-6 fw-black text-white">#{race.third_horse_id || '-'}</div>
                    <div className="small text-truncate">{horseById(race.third_horse_id)?.name || ''}</div>
                  </div>
                </div>
              </div>
              {roundUserWinnings > 0 ? (
                <div className="alert alert-success py-1 px-3 small fw-bold mb-3">
                  Your Winnings: +₹{roundUserWinnings.toFixed(2)}
                </div>
              ) : null}
              <button
                type="button"
                className="btn btn-warning text-dark fw-bold rounded-pill px-4"
                onClick={() => setDismissedPodiumRound(status?.round_id || '')}
              >
                NEXT RACE NOW
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 6 Runners Betting Board */}
      <div className="derby-card p-3 mb-3 shadow-lg">
        <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
          <div>
            <h5 className="fw-bold text-warning mb-0">
              <i className="fa-solid fa-flag-checkered me-2"></i> SELECT RUNNER &amp; BET TYPE
            </h5>
            <small className="text-white-50">Win: 1st Place • Place: Top 2 • Show: Top 3 Finishers</small>
          </div>
        </div>

        <div className="row g-3 mb-2">
          {horses.map((horse) => (
            <div key={horse.id} className="col-12 col-md-6 col-lg-4">
              <div className="runner-card h-100" style={{ borderTop: `3px solid ${horse.silk_color}` }}>
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <div className="d-flex align-items-center gap-2">
                    <div
                      className="silk-pill text-white shadow-sm"
                      style={{ backgroundColor: horse.silk_color, border: '1.5px solid rgba(255,255,255,0.4)' }}
                    >
                      {horse.gate}
                    </div>
                    <div>
                      <h6 className="mb-0 fw-bold text-white">{horse.name}</h6>
                      <small className="text-white-50">
                        <i className="fa-solid fa-user-ninja me-1" style={{ color: horse.silk_color }}></i>
                        {horse.jockey} • {horse.weight} • {horse.coat_name || 'Thoroughbred'}
                      </small>
                    </div>
                  </div>
                  <div className="text-end">
                    <span className="badge bg-black bg-opacity-60 text-warning border border-warning border-opacity-25 font-monospace small d-block">
                      ⭐ {horse.rating}
                    </span>
                    <span className="text-white-50 font-monospace" style={{ fontSize: '0.68rem' }}>Form: {horse.form}</span>
                  </div>
                </div>

                <div className="d-flex justify-content-between gap-2 mt-2">
                  {['win', 'place', 'show'].map((bt) => {
                    const amt = getSpotAmount(horse.id, bt);
                    return (
                      <div
                        key={bt}
                        className={`bet-spot-btn ${amt > 0 ? 'has-bet' : ''}`}
                        onClick={() => addBet(horse, bt)}
                      >
                        <div className={`text-uppercase small fw-bold ${bt === 'win' ? 'text-warning' : bt === 'place' ? 'text-info' : 'text-light'}`} style={{ fontSize: '0.72rem' }}>
                          {bt.toUpperCase()}
                        </div>
                        <div className={`fw-bold font-monospace fs-6 ${bt === 'win' ? 'text-warning' : bt === 'place' ? 'text-info' : 'text-light'}`}>
                          {horse[`${bt}_odds`]}x
                        </div>
                        {amt > 0 ? <div className="chip-badge">₹{amt}</div> : null}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Chip Selector & Action Deck */}
      <div className="derby-card shadow-lg mobile-sticky-footer" style={{ padding: '8px 10px' }}>
        <div className="chip-tray mb-2">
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

        <div className="d-flex align-items-center gap-2 w-100">
          <div className="text-end me-1" style={{ minWidth: '60px' }}>
            <span className="text-white-50 d-block" style={{ fontSize: '0.6rem' }}>STAKE</span>
            <span className="fw-black text-warning font-monospace" style={{ fontSize: '0.95rem' }}>₹{totalStake.toFixed(2)}</span>
          </div>

          <button type="button" className="btn btn-outline-danger btn-sm rounded-pill px-2 py-1 fw-bold" onClick={() => setSlip([])}>
            <i className="fa-solid fa-trash me-1"></i>CLEAR
          </button>

          <button
            type="button"
            className="btn btn-outline-info btn-sm rounded-pill px-2 py-1 fw-bold"
            onClick={() => setSlip((prev) => prev.map((b) => ({ ...b, amount: Math.min(maxBet, b.amount * 2) })))}
          >
            <i className="fa-solid fa-angles-up me-1"></i>2X
          </button>

          <button
            type="button"
            disabled={!slip.length || status?.is_locked}
            className="btn btn-warning text-dark fw-black rounded-pill px-3 py-1 shadow-lg flex-grow-1"
            onClick={confirmBets}
            style={{ fontSize: '0.85rem' }}
          >
            <i className="fa-solid fa-check me-1"></i> {status?.is_locked ? 'RACE LOCKED' : 'CONFIRM BETS'}
          </button>
        </div>
      </div>

      {/* 4 Tabs */}
      <div className="derby-card p-3 shadow-lg mt-3">
        <div className="d-flex flex-wrap border-bottom border-secondary mb-3 gap-1">
          <button type="button" className={`derby-tab-btn ${activeTab === 'myBets' ? 'active' : ''}`} onClick={() => setActiveTab('myBets')}>
            <i className="fa-solid fa-receipt me-1"></i> MY BETS ({serverMyBets.length})
          </button>
          <button type="button" className={`derby-tab-btn ${activeTab === 'slip' ? 'active' : ''}`} onClick={() => setActiveTab('slip')}>
            <i className="fa-solid fa-ticket me-1"></i> PENDING SLIP ({slip.length})
          </button>
          <button type="button" className={`derby-tab-btn ${activeTab === 'history' ? 'active' : ''}`} onClick={() => setActiveTab('history')}>
            <i className="fa-solid fa-clock-rotate-left me-1"></i> RECENT DERBY RESULTS
          </button>
          <button type="button" className={`derby-tab-btn ${activeTab === 'gates' ? 'active' : ''}`} onClick={() => setActiveTab('gates')}>
            <i className="fa-solid fa-chart-bar me-1"></i> GATE WIN %
          </button>
        </div>

        {activeTab === 'myBets' ? (
          <div className="table-responsive">
            <table className="table table-dark table-hover align-middle mb-0 small">
              <thead className="text-white-50">
                <tr>
                  <th>Round</th>
                  <th>Runner</th>
                  <th>Type</th>
                  <th>Odds</th>
                  <th>Stake</th>
                  <th>Payout</th>
                  <th className="text-end">Status</th>
                </tr>
              </thead>
              <tbody>
                {!user ? (
                  <tr>
                    <td colSpan={7} className="text-center py-4 text-white-50">
                      Please <Link to="/login" className="text-warning fw-bold">Login</Link> to view your Derby bets.
                    </td>
                  </tr>
                ) : serverMyBets.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-4 text-white-50">No Derby bets placed yet.</td>
                  </tr>
                ) : (
                  serverMyBets.map((b) => (
                    <tr key={b.id}>
                      <td className="font-monospace text-warning">#{b.round_id}</td>
                      <td className="fw-bold">{b.horse_name}</td>
                      <td className="text-uppercase">{b.bet_type}</td>
                      <td className="font-monospace text-info">{b.odds}x</td>
                      <td className="font-monospace">₹{Number(b.bet_amount).toFixed(2)}</td>
                      <td className="font-monospace text-success">{b.status === 'won' ? `+₹${Number(b.win_amount).toFixed(2)}` : '₹0.00'}</td>
                      <td className="text-end">
                        <span className={`badge ${b.status === 'won' ? 'bg-success' : b.status === 'lost' ? 'bg-danger' : 'bg-warning text-dark'}`}>
                          {b.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : activeTab === 'slip' ? (
          <div className="table-responsive">
            <table className="table table-dark table-hover align-middle mb-0">
              <thead className="text-white-50 small">
                <tr>
                  <th>Runner</th>
                  <th>Type</th>
                  <th className="text-end">Stake</th>
                  <th className="text-center">Odds</th>
                </tr>
              </thead>
              <tbody>
                {slip.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-center py-4 text-white-50">
                      Click any WIN, PLACE, or SHOW spot above to add bets!
                    </td>
                  </tr>
                ) : (
                  slip.map((b, i) => (
                    <tr key={i}>
                      <td className="fw-bold">{b.horse_name}</td>
                      <td className="text-uppercase">{b.bet_type}</td>
                      <td className="text-end font-monospace text-warning">₹{b.amount.toFixed(2)}</td>
                      <td className="text-center font-monospace">{b.odds}x</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : activeTab === 'history' ? (
          <div className="table-responsive">
            <table className="table table-dark table-hover align-middle mb-0 small">
              <thead className="text-white-50">
                <tr>
                  <th>Round ID</th>
                  <th>1st Place</th>
                  <th>2nd Place</th>
                  <th>3rd Place</th>
                  <th>Total Bets</th>
                  <th>Pool Wagered</th>
                  <th className="text-end">Payouts</th>
                </tr>
              </thead>
              <tbody>
                {recentHistory.map((rh) => (
                  <tr key={rh.round_id}>
                    <td className="font-monospace">#{rh.round_id}</td>
                    <td><span className="badge bg-warning text-dark font-monospace fw-bold">#{rh.winner_horse_id}</span></td>
                    <td><span className="badge bg-secondary text-white font-monospace">#{rh.second_horse_id || '-'}</span></td>
                    <td><span className="badge bg-dark border text-white-50 font-monospace">#{rh.third_horse_id || '-'}</span></td>
                    <td className="font-monospace">{rh.total_bets || 0}</td>
                    <td className="font-monospace text-warning">₹{Number(rh.total_pool || 0).toFixed(2)}</td>
                    <td className="text-end font-monospace text-success">₹{Number(rh.total_payout || 0).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="row g-2">
            {gateStats.map((g) => (
              <div key={g.gate} className="col-6 col-md-4">
                <div className="p-3 rounded-3 bg-dark border border-secondary border-opacity-25">
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <span className="fw-bold text-white">Gate #{g.gate}</span>
                    <span className="badge bg-warning text-dark font-monospace">{g.win_rate}%</span>
                  </div>
                  <div className="progress" style={{ height: '8px', background: 'rgba(255,255,255,0.1)' }}>
                    <div className="progress-bar bg-warning" style={{ width: `${g.win_rate}%` }}></div>
                  </div>
                  <div className="small text-white-50 mt-1">{g.wins} wins in last 50 races</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
