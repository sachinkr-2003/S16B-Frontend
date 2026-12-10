import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { GameMaintenanceBanner, RoundPlayersBadge, useGameActive } from '../../components/GameGuard';
import { useAuth } from '../../context/AuthContext';
import { LOTTERY_CSS } from '../../styles/lotteryCss';
import { apiFetch } from '../../utils/api';

const ADMIN_PORTAL_URL = import.meta.env.VITE_ADMIN_URL || 'http://localhost:5174';

const SLOT_KEYS = ['XA', 'XB', 'XC', 'XD', 'XE', 'XF', 'XG', 'XH', 'XI', 'XJ'];

function fmtIstClock() {
  return new Date().toLocaleTimeString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
}

function fmtIstDate(dateStr) {
  if (!dateStr) return '--';
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

export default function LotteryPage() {
  const { user, balance, setBalance } = useAuth();
  const [live, setLive] = useState(null);
  const [istClock, setIstClock] = useState(fmtIstClock());
  const [historyDate, setHistoryDate] = useState('');
  const [historyRows, setHistoryRows] = useState([]);
  const [slotTime, setSlotTime] = useState('');
  const [slotKey, setSlotKey] = useState('XA');
  const [chosenNumber, setChosenNumber] = useState('');
  const [amount, setAmount] = useState('10');
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);

  const [voiceOn, setVoiceOn] = useState(() => localStorage.getItem('vbl_voice_enabled') === '1');
  const [voiceLang, setVoiceLang] = useState(() => localStorage.getItem('vbl_voice_lang') || 'en-IN');
  const [speakingText, setSpeakingText] = useState('');
  const [speakingSlotKey, setSpeakingSlotKey] = useState('');
  const [localSec, setLocalSec] = useState(0);
  const [inactiveMsg, setInactiveMsg] = useState('');

  const lastAnnouncedSlotRef = useRef('');
  const speechAbortRef = useRef(false);
  const minInitRef = useRef(false);
  const gameAllowed = useGameActive('lottery', Boolean(inactiveMsg));

  const showToastMsg = (title, text, isErr = false) => {
    setToast({ title, text, isErr });
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    localStorage.setItem('vbl_voice_enabled', voiceOn ? '1' : '0');
  }, [voiceOn]);

  useEffect(() => {
    localStorage.setItem('vbl_voice_lang', voiceLang);
  }, [voiceLang]);

  const stopSpeech = useCallback(() => {
    speechAbortRef.current = true;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingText('');
    setSpeakingSlotKey('');
  }, []);

  const announceNumbers = useCallback(
    (slotLabel, numsObj) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      stopSpeech();
      speechAbortRef.current = false;
      const queue = [
        {
          key: '',
          text:
            voiceLang === 'hi-IN'
              ? `एस सोलह बी लाइव लॉटरी परिणाम ${slotLabel}`
              : `S16B Live Lottery Result for ${slotLabel}`,
        },
      ];
      SLOT_KEYS.forEach((k) => {
        const val = numsObj?.[k] ?? '--';
        for (let rep = 0; rep < 3; rep += 1) {
          queue.push({
            key: k,
            text: voiceLang === 'hi-IN' ? `${k}, ${val}` : `${k}, ${val}`,
          });
        }
      });

      let idx = 0;
      const speakNext = () => {
        if (speechAbortRef.current || idx >= queue.length) {
          setSpeakingText('');
          setSpeakingSlotKey('');
          return;
        }
        const item = queue[idx++];
        setSpeakingSlotKey(item.key);
        setSpeakingText(`Announcing ${slotLabel}${item.key ? ` • ${item.key}` : ''}...`);
        const utter = new SpeechSynthesisUtterance(item.text);
        utter.lang = voiceLang;
        utter.rate = 0.95;
        utter.onend = speakNext;
        utter.onerror = () => {
          setSpeakingText('');
          setSpeakingSlotKey('');
        };
        window.speechSynthesis.speak(utter);
      };
      speakNext();
    },
    [stopSpeech, voiceLang]
  );

  const loadLive = useCallback(async () => {
    const { ok, status, data } = await apiFetch('/api/live-status');
    if (status === 403 && data?.game_inactive) {
      setInactiveMsg(data.message || '2-Digit Lottery is currently inactive.');
      return;
    }
    if (ok && data.success) {
      setInactiveMsg('');
      setLive(data);
      if (data.nextUpcomingSlot?.secondsRemaining !== undefined) {
        setLocalSec(Number(data.nextUpcomingSlot.secondsRemaining));
      }
      if (!minInitRef.current && data.min_bet) {
        minInitRef.current = true;
        setAmount(String(data.min_bet));
      }
      if (!historyDate && data.currentDate) setHistoryDate(data.currentDate);
      if (!slotTime && data.nextUpcomingSlot?.slot_time) setSlotTime(data.nextUpcomingSlot.slot_time);
      if (user && typeof data.balance === 'number') setBalance(data.balance);

      const pubSlot = data.currentPublishedSlot?.slot_time;
      if (pubSlot && lastAnnouncedSlotRef.current && lastAnnouncedSlotRef.current !== pubSlot) {
        lastAnnouncedSlotRef.current = pubSlot;
        if (localStorage.getItem('vbl_voice_enabled') === '1') {
          announceNumbers(pubSlot, data.currentPublishedSlot.numbers);
        }
      } else if (pubSlot && !lastAnnouncedSlotRef.current) {
        lastAnnouncedSlotRef.current = pubSlot;
      }
    }
  }, [announceNumbers, historyDate, setBalance, slotTime, user]);

  const loadHistory = useCallback(async (date) => {
    const q = date ? `?date=${date}` : '';
    const { ok, data } = await apiFetch(`/api/results/history${q}`);
    if (ok && data.success) setHistoryRows(data.rows || []);
  }, []);

  useEffect(() => {
    loadLive();
    const timer = setInterval(loadLive, 3000);
    const clock = setInterval(() => {
      setIstClock(fmtIstClock());
      setLocalSec((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => {
      clearInterval(timer);
      clearInterval(clock);
      stopSpeech();
    };
  }, [loadLive, stopSpeech]);

  useEffect(() => {
    if (historyDate) loadHistory(historyDate);
  }, [historyDate, loadHistory]);

  const handlePlaceBet = async (e) => {
    e.preventDefault();
    if (!user) {
      showToastMsg('Login Required', 'Please login to place a lottery bet.', true);
      return;
    }
    if (!slotTime || slotTime === 'No Open Slot') {
      showToastMsg('No Open Slot', 'No betting slot is currently open.', true);
      return;
    }
    if (!/^\d{2}$/.test(chosenNumber)) {
      showToastMsg('Invalid Number', 'Please enter an exact 2-digit number (00–99).', true);
      return;
    }
    const amtNum = Number(amount);
    if (!Number.isFinite(amtNum) || amtNum < minBet || amtNum > maxBet) {
      showToastMsg('Invalid Stake', `Bet amount must be between ₹${minBet} and ₹${maxBet}.`, true);
      return;
    }
    setLoading(true);
    try {
      const { ok, data } = await apiFetch('/api/bets/place', {
        method: 'POST',
        body: JSON.stringify({
          slot_time: slotTime,
          slot_key: slotKey,
          chosen_number: chosenNumber,
          amount: amtNum,
        }),
      });
      showToastMsg(ok && data.success ? 'Bet Placed!' : 'Bet Rejected', data.message, !(ok && data.success));
      if (ok && data.success) {
        setBalance(data.new_balance);
        setChosenNumber('');
      }
    } finally {
      setLoading(false);
    }
  };

  const secLeft = localSec;
  const mins = String(Math.floor(secLeft / 60)).padStart(2, '0');
  const secs = String(secLeft % 60).padStart(2, '0');
  const ringCircumference = 2 * Math.PI * 32;
  const ringPct = Math.min(1, Math.max(0, secLeft / 1200));
  const ringOffset = ringCircumference * ringPct;

  const winMult = Number(live?.win_multiplier || 90);
  const minBet = Number(live?.min_bet || 10);
  const maxBet = Number(live?.max_bet || 10000);
  const potentialWin = (Number(amount || 0) * winMult).toFixed(2);
  const latestNums = live?.currentPublishedSlot?.numbers || {};
  const openSlotsList = (live?.slots_today || []).filter((s) => s.is_betting_open);

  if (!gameAllowed) {
    return <GameMaintenanceBanner gameName="2-Digit Hourly Lottery" message={inactiveMsg} />;
  }

  return (
    <>
      <style>{LOTTERY_CSS}</style>

      {/* Interactive Demo & Simulation Control Strip */}
      <div className="demo-bar d-none d-md-flex">
        <div className="demo-title">
          <i className="fa-solid fa-server"></i>
          <span>2-DIGIT LOTTERY ENGINE: 2-MIN EARLY GENERATION &amp; AUTO PAYOUT</span>
        </div>
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <span>Server Clock (IST):</span>
          <span className="demo-time">{istClock}</span>
          <button
            type="button"
            className="btn-demo"
            onClick={() => announceNumbers(live?.currentPublishedSlot?.slot_time || 'Latest', latestNums)}
            title="Test 3x voice announcement"
          >
            <i className="fa-solid fa-headphones me-1"></i> Voice Test
          </button>
          {(user?.role === 'admin' || user?.admin_role) && (
            <>
              <a href={ADMIN_PORTAL_URL} target="_blank" rel="noopener noreferrer" className="btn-demo">
                <i className="fa-solid fa-gauge me-1"></i> Admin Dashboard
              </a>
              <a href={`${ADMIN_PORTAL_URL}/results`} target="_blank" rel="noopener noreferrer" className="btn-demo">
                <i className="fa-solid fa-sliders me-1"></i> Result Controlling
              </a>
            </>
          )}
        </div>
      </div>

      <main className="main-wrapper">
        <div className="container-xl">
          {/* Header Banner & Quick Arena Switcher */}
          <div className="lottery-hero-nav mb-4">
            <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
              <div className="d-flex align-items-center gap-3">
                <Link
                  to="/"
                  className="btn btn-outline-light btn-sm rounded-circle d-flex align-items-center justify-content-center"
                  style={{ width: '40px', height: '40px' }}
                  title="Back to Lobby"
                >
                  <i className="fa-solid fa-arrow-left"></i>
                </Link>
                <div>
                  <div className="d-flex align-items-center gap-2">
                    <h1 className="h4 mb-0 fw-bold text-white d-flex align-items-center gap-2">
                      <i className="fa-solid fa-dice text-info"></i> 2-Digit Lottery (दो-अंक लॉटरी)
                    </h1>
                    <span className="badge bg-success rounded-pill px-2 py-1 small">
                      <i className="fa-solid fa-circle me-1" style={{ fontSize: '0.5rem' }}></i> {winMult}X PAYOUT
                    </span>
                    <RoundPlayersBadge
                      gameKey="lottery"
                      roundId={`${live?.currentDate || ''}:${live?.nextUpcomingSlot?.slot_time || live?.currentPublishedSlot?.slot_time || 'slot'}`}
                      serverCount={live?.round_players_count}
                    />
                  </div>
                  <div className="text-white-50 small mt-1">
                    Hourly official slot draws (XA–XJ) • 100% Probabilities Automated Settlement
                  </div>
                </div>
              </div>

              <div className="d-flex align-items-center gap-2 flex-wrap">
                <Link
                  to="/wingo"
                  className="btn btn-sm text-white rounded-pill px-3 fw-bold shadow-sm"
                  style={{ background: 'linear-gradient(135deg, #ec4899, #8b5cf6)' }}
                >
                  <i className="fa-solid fa-gamepad me-1"></i> Play WinGo (30s)
                </Link>
                <Link
                  to="/andar-bahar"
                  className="btn btn-sm text-white rounded-pill px-3 fw-bold shadow-sm"
                  style={{ background: 'linear-gradient(135deg, #f59e0b, #b45309)' }}
                >
                  <i className="fa-solid fa-diamond me-1"></i> Andar Bahar Live
                </Link>
                <a href="#betSlipForm" className="btn btn-sm btn-info rounded-pill px-3 fw-bold text-dark shadow-sm">
                  <i className="fa-solid fa-ticket me-1"></i> Place Bet Slip
                </a>
              </div>
            </div>
          </div>

          {/* 1. Hero Section: Live Results & Next Slot Countdown */}
          <section className="hero-live-card mb-4" id="liveSection">
            <div className="hero-header-row">
              <div className="hero-title-group">
                <div className="d-flex align-items-center gap-2 mb-1">
                  <span className="badge bg-primary px-3 py-1 rounded-pill fw-bold text-uppercase" style={{ fontSize: '0.75rem' }}>
                    <i className="fa-solid fa-dice me-1"></i> HOURLY DRAWS
                  </span>
                  <span className="badge-live-pulse">
                    <span className="live-dot"></span>
                    LIVE RESULT
                  </span>
                </div>
                <h2 className="hero-heading">Today&apos;s Published Numbers (XA – XJ)</h2>
                <p className="hero-subtitle">
                  Official 2-digit lottery numbers published in real time according to Indian Standard Time (IST).
                </p>
              </div>

              <div className="d-flex align-items-center gap-3 flex-wrap">
                {speakingText ? (
                  <div className="speaking-banner active">
                    <div className="sound-wave speaking">
                      <div className="bar"></div>
                      <div className="bar"></div>
                      <div className="bar"></div>
                      <div className="bar"></div>
                    </div>
                    <span>{speakingText}</span>
                    <button
                      type="button"
                      className="btn btn-sm text-info p-0 ms-1"
                      onClick={stopSpeech}
                      title="Mute/Stop Speech"
                    >
                      <i className="fa-solid fa-circle-xmark"></i>
                    </button>
                  </div>
                ) : null}

                <div className="d-flex align-items-center gap-2">
                  <button
                    type="button"
                    className={`voice-control-pill ${voiceOn ? 'active' : ''}`}
                    onClick={() => {
                      const next = !voiceOn;
                      setVoiceOn(next);
                      if (next) announceNumbers(live?.currentPublishedSlot?.slot_time || 'Latest', latestNums);
                      else stopSpeech();
                    }}
                    title="Toggle AI Voice Announcements"
                  >
                    <i className={`fa-solid ${voiceOn ? 'fa-volume-high' : 'fa-volume-xmark'}`}></i>
                    <span>AI Voice: {voiceOn ? 'ON' : 'OFF'}</span>
                  </button>

                  <select className="voice-lang-select" value={voiceLang} onChange={(e) => setVoiceLang(e.target.value)}>
                    <option value="hi-IN">🇮🇳 हिन्दी (Hindi)</option>
                    <option value="en-IN">🇮🇳 English (India)</option>
                  </select>
                </div>

                <div className="hero-last-updated">
                  <i className="fa-regular fa-clock"></i>
                  <span>
                    Last updated at <strong>{live?.currentPublishedSlot?.slot_time || '--'}</strong>
                  </span>
                </div>
              </div>
            </div>

            <div className="hero-content-grid">
              {/* Latest Result Card */}
              <div className="latest-result-card">
                <div className="latest-result-header">
                  <h2 className="latest-result-title">
                    <i className="fa-solid fa-chart-simple"></i> Latest Result
                  </h2>
                  <div className="latest-meta-pills">
                    <div className="meta-pill">
                      <i className="fa-regular fa-calendar"></i>
                      <span>{fmtIstDate(live?.currentPublishedSlot?.date || live?.currentDate)}</span>
                    </div>
                    <div className={`meta-pill ${speakingText && !speakingSlotKey ? 'speaking-active-time' : ''}`} id="heroTimePill">
                      <i className="fa-regular fa-clock"></i>
                      <span>{live?.currentPublishedSlot?.slot_time || '--'}</span>
                    </div>
                  </div>
                </div>

                <div className="slots-grid">
                  {SLOT_KEYS.map((k) => (
                    <div key={k} id={`slot-${k}`} className={`slot-box ${speakingSlotKey === k ? 'speaking-active-box' : ''}`}>
                      <div className="slot-label">{k}</div>
                      <div className="slot-value">{latestNums[k] ?? '--'}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Next Update Card */}
              <div className="next-update-card">
                <div>
                  <div className="next-update-header">
                    <i className="fa-regular fa-clock"></i>
                    <span>Next Slot Draw</span>
                  </div>
                  <div className="next-update-main">
                    <div className="next-time-col">
                      <div className="next-slot-time">{live?.nextUpcomingSlot?.slot_time || '--'}</div>
                      <div className="updates-in-label">Closes in</div>
                      <div className="countdown-timer-display">
                        {mins}:{secs}
                      </div>
                    </div>

                    <div className="circle-progress-container">
                      <svg className="progress-ring" width="76" height="76">
                        <circle className="progress-ring-bg" strokeWidth="4" fill="transparent" r="32" cx="38" cy="38" />
                        <circle
                          className="progress-ring-circle"
                          strokeWidth="4"
                          fill="transparent"
                          r="32"
                          cx="38"
                          cy="38"
                          style={{
                            strokeDasharray: `${ringCircumference} ${ringCircumference}`,
                            strokeDashoffset: ringOffset,
                          }}
                        />
                      </svg>
                      <i className="fa-solid fa-hourglass-half hourglass-icon-center"></i>
                    </div>
                  </div>
                </div>

                <div className="next-update-footer">
                  <div className="auto-update-text">
                    <i className="fa-regular fa-calendar-check text-primary"></i>
                    <span>Hourly draws scheduled throughout the day.</span>
                  </div>
                  <div className="early-generation-badge">
                    <i className="fa-solid fa-bolt text-warning"></i>
                    <span>
                      Generates {live?.lockMinutes || 2} min early
                      {live?.nextUpcomingSlot?.gen_time ? ` at ${live.nextUpcomingSlot.gen_time}` : ''}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 2. Today's Hourly Slots Schedule Board */}
          <section className="slots-board-card mb-5">
            <div className="slots-board-header d-flex align-items-center justify-content-between flex-wrap gap-2">
              <div>
                <h3 className="h5 fw-bold mb-1 text-dark d-flex align-items-center gap-2">
                  <i className="fa-solid fa-calendar-day text-primary"></i> Today&apos;s Time Slots Schedule
                </h3>
                <div className="text-muted small">
                  Real-time status of all hourly slot draws for today. Click any open slot to pre-fill the bet slip.
                </div>
              </div>
              <div className="small fw-bold text-muted">
                Target Slot:{' '}
                <span className="badge bg-primary rounded-pill px-3 py-1 font-monospace">
                  {live?.nextUpcomingSlot?.slot_time || '--'}
                </span>
              </div>
            </div>

            <div className="p-3">
              <div className="row g-3">
                {(live?.slots_today || []).map((slotItem) => {
                  const st = slotItem.slot_time;
                  const isGen = slotItem.is_generated;
                  const isOpen = slotItem.is_betting_open;
                  const isNext = st === live?.nextUpcomingSlot?.slot_time;
                  const rowRes = historyRows.find((r) => r.slot_time === st && r.status === 'published');

                  return (
                    <div key={st} className="col-6 col-sm-4 col-md-3 col-lg-2">
                      <div className={`slot-cell-card ${isNext ? 'slot-active' : isGen ? 'slot-completed' : ''}`}>
                        <div>
                          <div className="slot-time-title mb-1">{st}</div>
                          {isGen ? (
                            <span className="slot-status-pill bg-success-subtle text-success border border-success-subtle">
                              <i className="fa-solid fa-check me-1"></i> Completed
                            </span>
                          ) : isNext && isOpen ? (
                            <span className="slot-status-pill bg-primary text-white">
                              <i className="fa-solid fa-bolt me-1"></i> Betting Open
                            </span>
                          ) : isOpen ? (
                            <span className="slot-status-pill bg-info-subtle text-info-emphasis border border-info-subtle">
                              <i className="fa-solid fa-clock me-1"></i> Open
                            </span>
                          ) : (
                            <span className="slot-status-pill bg-light text-muted border">Locked</span>
                          )}
                        </div>

                        <div className="mt-2">
                          {rowRes ? (
                            <div className="slot-preview-nums">
                              <span className="slot-mini-num">{rowRes.numbers?.XA ?? '--'}</span>
                              <span className="slot-mini-num">{rowRes.numbers?.XB ?? '--'}</span>
                              <span className="slot-mini-num">{rowRes.numbers?.XC ?? '--'}</span>
                            </div>
                          ) : null}

                          {isOpen ? (
                            <button
                              type="button"
                              className={`btn btn-sm ${isNext ? 'btn-primary' : 'btn-outline-primary'} rounded-pill w-100 py-1 fw-bold mt-1`}
                              style={{ fontSize: '0.75rem' }}
                              onClick={() => {
                                setSlotTime(st);
                                document.getElementById('betSlipForm')?.scrollIntoView({ behavior: 'smooth' });
                              }}
                            >
                              Bet This &darr;
                            </button>
                          ) : (
                            <div className="small text-muted py-1" style={{ fontSize: '0.72rem' }}>
                              Draw Done
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 3. Interactive Play / Bet Slip Section */}
          <section className="card-custom mb-5 overflow-hidden shadow-sm border-0">
            <div className="p-4 text-white" style={{ background: 'linear-gradient(135deg, #09192f 0%, #0e2a50 50%, #153965 100%)' }}>
              <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
                <div>
                  <span className="badge bg-success px-3 py-1 rounded-pill fw-bold text-uppercase mb-2">
                    <i className="fa-solid fa-gamepad me-1"></i> Interactive Betting Slip
                  </span>
                  <h3 className="fw-bold mb-1 text-white">Place Your 2-Digit Wager</h3>
                  <p className="text-white-50 small mb-0">
                    Select upcoming slot, choose column (`XA`–`XJ`) &amp; pick 2-digit number (00–99). Win {winMult}X payout!
                  </p>
                </div>

                {user ? (
                  <div className="d-flex align-items-center gap-2 flex-wrap">
                    <Link
                      to="/wallet/withdraw"
                      className="text-decoration-none text-end p-2 px-3 rounded-3 bg-white bg-opacity-10 border border-white border-opacity-10 text-white"
                    >
                      <div className="text-white-50" style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase' }}>
                        Wallet Balance <i className="fa-solid fa-arrow-up-right-from-square ms-1" style={{ fontSize: '0.65rem' }}></i>
                      </div>
                      <div className="fs-4 fw-bold text-success font-monospace">
                        ₹{Number(balance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </div>
                    </Link>
                    <Link to="/wallet/withdraw" className="btn btn-warning rounded-pill px-3 py-2 fw-bold text-dark shadow-sm">
                      <i className="fa-solid fa-arrow-up-from-bracket me-1"></i> Withdraw
                    </Link>
                    <Link to="/wallet/deposit" className="btn btn-success rounded-pill px-3 py-2 fw-bold shadow-sm">
                      <i className="fa-solid fa-plus-circle me-1"></i> Deposit
                    </Link>
                  </div>
                ) : (
                  <div>
                    <Link to="/login" className="btn btn-warning rounded-pill px-4 py-2 fw-bold text-dark shadow-sm">
                      <i className="fa-solid fa-right-to-bracket me-1"></i> Login to Play
                    </Link>
                  </div>
                )}
              </div>
            </div>

            <div className="card-custom-body p-4 bg-white">
              <form id="betSlipForm" onSubmit={handlePlaceBet}>
                <div className="row g-3 align-items-end">
                  <div className="col-md-3">
                    <label className="form-label fw-bold small text-muted">1. Target Slot Time</label>
                    <select
                      className="form-select form-select-lg fw-bold text-primary"
                      value={slotTime}
                      onChange={(e) => setSlotTime(e.target.value)}
                      required
                    >
                      {(openSlotsList.length > 0 ? openSlotsList : [{ slot_time: slotTime || 'No Open Slot' }]).map((s) => (
                        <option key={s.slot_time} value={s.slot_time}>
                          {s.slot_time}
                        </option>
                      ))}
                    </select>
                    <div className="form-text small text-danger">
                      <i className="fa-solid fa-lock me-1"></i> Closes {live?.lockMinutes || 2} min before slot
                    </div>
                  </div>

                  <div className="col-md-2">
                    <label className="form-label fw-bold small text-muted">2. Column</label>
                    <select
                      className="form-select form-select-lg fw-bold"
                      value={slotKey}
                      onChange={(e) => setSlotKey(e.target.value)}
                      required
                    >
                      {SLOT_KEYS.map((k) => (
                        <option key={k} value={k}>
                          {k}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-md-2">
                    <label className="form-label fw-bold small text-muted">3. Number (00-99)</label>
                    <input
                      type="text"
                      className="form-control form-control-lg text-center font-monospace fw-bold fs-4"
                      placeholder="45"
                      maxLength={2}
                      value={chosenNumber}
                      onChange={(e) => setChosenNumber(e.target.value.replace(/\D/g, '').slice(0, 2))}
                      required
                    />
                  </div>

                  <div className="col-md-3">
                    <label className="form-label fw-bold small text-muted">4. Wager Amount (₹)</label>
                    <div className="input-group input-group-lg">
                      <span className="input-group-text bg-light fw-bold">₹</span>
                      <input
                        type="number"
                        step="1"
                        min={minBet}
                        max={maxBet}
                        className="form-control fw-bold font-monospace"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        required
                      />
                    </div>
                    <div className="form-text small text-muted">
                      Min: ₹{minBet} • Max: ₹{maxBet}
                    </div>
                  </div>

                  <div className="col-md-2">
                    <button
                      type="submit"
                      disabled={loading}
                      className="btn btn-primary btn-lg w-100 rounded-pill fw-bold shadow-sm"
                      style={{ background: '#0077b6', border: 'none' }}
                    >
                      <i className="fa-solid fa-dice me-1"></i> {loading ? 'Placing...' : 'Place Bet'}
                    </button>
                  </div>
                </div>

                <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mt-3 pt-3 border-top">
                  <div className="d-flex align-items-center gap-2 flex-wrap">
                    <span className="small text-muted fw-bold">Quick Chips:</span>
                    {[10, 50, 100, 500, 1000].map((val) => (
                      <button
                        key={val}
                        type="button"
                        className="btn btn-sm btn-outline-secondary rounded-pill px-3 fw-bold"
                        onClick={() => setAmount(String(val))}
                      >
                        ₹{val}
                      </button>
                    ))}
                  </div>

                  <div className="text-end">
                    <span className="text-muted small">Potential Win ({winMult}x): </span>
                    <span className="fs-5 fw-bold text-success font-monospace">₹{potentialWin}</span>
                  </div>
                </div>
              </form>
            </div>
          </section>

          {/* 4. Official 2-Digit Lottery Result History Archive */}
          <section className="history-card" id="historySection">
            <div className="history-card-header d-flex align-items-center justify-content-between flex-wrap gap-2">
              <div className="d-flex align-items-center gap-2">
                <h2 className="history-title mb-0">
                  <i className="fa-solid fa-clock-rotate-left text-primary"></i> 2-Digit Lottery Draw Results Archive
                </h2>
              </div>
              <div className="text-muted small">All 10 column draws (XA through XJ)</div>
            </div>

            <div className="p-3">
              <form
                className="search-form-row mb-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  loadHistory(historyDate);
                }}
              >
                <div className="date-picker-group">
                  <label htmlFor="startDateInput">Pick Date</label>
                  <div className="date-input-wrapper">
                    <input
                      type="date"
                      id="startDateInput"
                      value={historyDate}
                      onChange={(e) => setHistoryDate(e.target.value)}
                    />
                  </div>
                </div>

                <button type="submit" className="btn-search-results">
                  <i className="fa-solid fa-magnifying-glass"></i>
                  <span>Search Results</span>
                </button>
              </form>

              <div className="table-responsive-custom">
                <table className="table-history">
                  <thead>
                    <tr>
                      <th className="th-date">Date</th>
                      <th className="th-time">Time</th>
                      {SLOT_KEYS.map((k) => (
                        <th key={k}>{k}</th>
                      ))}
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {historyRows.length === 0 ? (
                      <tr>
                        <td colSpan={13} className="text-center py-4 text-muted">
                          No draw results found for this date.
                        </td>
                      </tr>
                    ) : (
                      historyRows.map((row) => (
                        <tr key={row.slot_time} className={row.status === 'published' ? 'published-row' : ''}>
                          <td>{row.fullDate || fmtIstDate(historyDate)}</td>
                          <td className="fw-bold">{row.slot_time}</td>
                          {SLOT_KEYS.map((k) => (
                            <td key={k} className="val-cell font-monospace fw-bold">
                              {row.numbers?.[k] ?? '-'}
                            </td>
                          ))}
                          <td>
                            {row.status === 'published' ? (
                              <span className="badge bg-success-subtle text-success rounded-pill px-2 py-1">Published</span>
                            ) : (
                              <span className="badge bg-light text-muted border rounded-pill px-2 py-1">Pending</span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="history-note-box mt-3">
                <i className="fa-solid fa-circle-info"></i>
                <div>
                  <strong>Please Note:</strong> All 2-Digit Lottery results are officially generated and published online in Indian Standard Time (IST). Draws generate 2 minutes prior to slot time.
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      {toast && (
        <div className="live-toast show" style={{ borderColor: toast.isErr ? '#ef4444' : '#10b981' }}>
          <i className={`fa-solid ${toast.isErr ? 'fa-circle-xmark text-danger' : 'fa-circle-check text-success'}`}></i>
          <div>
            <div className="fw-bold" style={{ fontSize: '0.9rem' }}>
              {toast.title}
            </div>
            <div style={{ fontSize: '0.8rem', color: '#cbd5e1' }}>{toast.text}</div>
          </div>
        </div>
      )}
    </>
  );
}
