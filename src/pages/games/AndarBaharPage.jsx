import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { GameMaintenanceBanner, RoundPlayersBadge, useGameActive } from '../../components/GameGuard';
import { useAuth } from '../../context/AuthContext';
import { ANDAR_BAHAR_CSS } from '../../styles/andarBaharCss';
import { apiFetch } from '../../utils/api';
import { playChipSound, playDealSound, playWinChime } from '../../utils/sound';

const SUIT_SYM = { H: '♥', D: '♦', C: '♣', S: '♠' };

function renderCardHtml(card, highlight = false) {
  if (!card) return null;
  const sym = SUIT_SYM[card.suit] || card.symbol || card.suit || '♠';
  const isRed = card.suit === 'H' || card.suit === 'D' || card.color === 'red' || sym === '♥' || sym === '♦';
  return (
    <div className={`playing-card ${isRed ? 'card-red' : 'card-black'} ${highlight ? 'highlight-winner' : ''}`}>
      <div className="card-corner-top">
        <span>{card.rank}</span>
        <span>{sym}</span>
      </div>
      <div className="card-center-suit">{sym}</div>
      <div className="card-corner-bottom">
        <span>{card.rank}</span>
        <span>{sym}</span>
      </div>
    </div>
  );
}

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

export default function AndarBaharPage() {
  const { user, balance, setBalance } = useAuth();
  const [status, setStatus] = useState(null);
  const [remaining, setRemaining] = useState(35);
  const [chip, setChip] = useState(100);
  const [chipInput, setChipInput] = useState('100');
  const [selectedSide, setSelectedSide] = useState({ bet_type: 'main', bet_selection: 'andar', label: 'ANDAR (1.95X)' });
  const [myBets, setMyBets] = useState([]);
  const [myStats, setMyStats] = useState({ total_bets: 0, total_wagered: 0, total_won: 0, net_profit: 0 });
  const [roundsHistory, setRoundsHistory] = useState([]);
  const [activeTab, setActiveTab] = useState('results');
  const [soundOn, setSoundOn] = useState(true);
  const [msg, setMsg] = useState(null);
  const [winModal, setWinModal] = useState(null);
  const [revealedCount, setRevealedCount] = useState(0);
  const [inactiveMsg, setInactiveMsg] = useState('');

  const roundRef = useRef('');
  const shownWinRoundRef = useRef('');
  const andarRailRef = useRef(null);
  const baharRailRef = useRef(null);
  const gameAllowed = useGameActive('andar_bahar', Boolean(inactiveMsg));

  const setChipValue = (v) => {
    setChip(v);
    setChipInput(String(v));
  };

  const loadStatus = useCallback(async () => {
    const { ok, status: code, data } = await apiFetch('/api/andar-bahar/status');
    if (code === 403 && data?.game_inactive) {
      setInactiveMsg(data.message || 'Andar Bahar is currently paused.');
      return;
    }
    if (ok && data.success) {
      setInactiveMsg('');
      if (data.round_id !== roundRef.current) {
        roundRef.current = data.round_id;
        setRevealedCount(0);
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
    const { ok, data } = await apiFetch('/api/andar-bahar/my-bets');
    if (ok && data.success) {
      setMyBets(data.bets || []);
      if (data.stats) setMyStats(data.stats);
    }
  }, [user]);

  const loadRoundsHistory = useCallback(async () => {
    const { ok, data } = await apiFetch('/api/andar-bahar/history');
    if (ok && data.success) setRoundsHistory(data.rounds || []);
  }, []);

  useEffect(() => {
    loadStatus();
    loadMyBets();
    loadRoundsHistory();
    const poll = setInterval(() => {
      loadStatus();
      loadMyBets();
    }, 2000);
    return () => clearInterval(poll);
  }, [loadMyBets, loadRoundsHistory, loadStatus]);

  useEffect(() => {
    const t = setInterval(() => setRemaining((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, []);

  const dealt = status?.dealt_cards || [];
  useEffect(() => {
    if (dealt.length === 0) {
      setRevealedCount(0);
      return undefined;
    }
    if (revealedCount >= dealt.length) return undefined;
    const t = setTimeout(() => {
      setRevealedCount((c) => {
        const next = Math.min(dealt.length, c + 1);
        playDealSound(soundOn);
        return next;
      });
      if (andarRailRef.current) andarRailRef.current.scrollLeft = andarRailRef.current.scrollWidth;
      if (baharRailRef.current) baharRailRef.current.scrollLeft = baharRailRef.current.scrollWidth;
    }, 260);
    return () => clearTimeout(t);
  }, [dealt.length, revealedCount, soundOn]);

  const mults = status?.multipliers || {};
  const minBet = Number(mults.min_bet ?? 10);
  const maxBet = Number(mults.max_bet ?? 50000);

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
      setMsg({ type: 'error', text: `Stake must be between ₹${minBet} and ₹${maxBet}.` });
      return;
    }
    const { ok, data } = await apiFetch('/api/andar-bahar/place-bet', {
      method: 'POST',
      body: JSON.stringify({
        bet_type: selectedSide.bet_type,
        bet_selection: selectedSide.bet_selection,
        amount: stake,
      }),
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
    return <GameMaintenanceBanner gameName="Andar Bahar Live" message={inactiveMsg} />;
  }

  const visibleDealt = dealt.slice(0, revealedCount);
  const andarCards = visibleDealt.filter((c) => c.side === 'andar');
  const baharCards = visibleDealt.filter((c) => c.side === 'bahar');
  const allRevealed = dealt.length > 0 && revealedCount >= dealt.length;

  const myActiveBets = status?.my_active_bets || [];
  const activeAmt = (sel) =>
    myActiveBets
      .filter((b) => String(b.bet_selection).toLowerCase() === sel)
      .reduce((s, b) => s + Number(b.amount || 0), 0);
  const myAndarAmt = activeAmt('andar');
  const myBaharAmt = activeAmt('bahar');

  const recentHistory = status?.recent_history || [];
  const totalHist = Math.max(1, recentHistory.length);
  const andarCount = recentHistory.filter((r) => r.winning_side === 'andar').length;
  const andarPct = recentHistory.length ? Math.round((andarCount / totalHist) * 100) : 50;
  const baharPct = 100 - andarPct;

  const joker = status?.joker_card || { rank: 'K', suit: 'H', color: 'red' };
  const jokerSym = SUIT_SYM[joker.suit] || joker.symbol || '♥';
  const jokerRed = joker.suit === 'H' || joker.suit === 'D' || joker.color === 'red';

  const sideRanges = [
    { key: '1_5', label: '1 – 5 Cards', odd: mults.range_1_5 || '3.50' },
    { key: '6_10', label: '6 – 10 Cards', odd: mults.range_6_10 || '4.00' },
    { key: '11_15', label: '11 – 15 Cards', odd: mults.range_11_15 || '5.00' },
    { key: '16_25', label: '16 – 25 Cards', odd: mults.range_16_25 || '4.50' },
    { key: '26_plus', label: '26+ Cards', odd: mults.range_26_plus || '8.00' },
  ];

  return (
    <div className="casino-container py-3">
      <style>{ANDAR_BAHAR_CSS}</style>

      {/* Header Navigation & Stats Bar */}
      <div className="casino-header-bar p-3 mb-3 d-flex align-items-center justify-content-between flex-wrap gap-3">
        <div className="d-flex align-items-center gap-3">
          <Link to="/" className="btn btn-outline-light btn-sm rounded-circle d-flex align-items-center justify-content-center" style={{ width: '38px', height: '38px' }} title="Back to Lobby">
            <i className="fa-solid fa-arrow-left"></i>
          </Link>
          <div>
            <div className="d-flex align-items-center gap-2">
              <h1 className="h4 mb-0 fw-bold text-white d-flex align-items-center gap-2">
                <i className="fa-solid fa-diamond text-warning"></i> ANDAR BAHAR LIVE
              </h1>
              <span className="badge bg-danger rounded-pill px-2 py-1 small">
                <i className="fa-solid fa-circle me-1" style={{ fontSize: '0.5rem' }}></i> LIVE CASINO
              </span>
              <RoundPlayersBadge gameKey="andar_bahar" roundId={status?.round_id || ''} />
            </div>
            <div className="text-white-50 small mt-1">
              Round: <span className="font-monospace fw-bold text-warning">{status?.round_id || '---'}</span> • Andar:{' '}
              <span className="text-danger fw-bold">{mults.andar || '1.95'}x</span> | Bahar:{' '}
              <span className="text-primary fw-bold">{mults.bahar || '1.95'}x</span>
            </div>
          </div>
        </div>

        <div className="d-flex align-items-center gap-3">
          <div className="text-center px-4 py-2 rounded-4" style={{ background: 'rgba(0,0,0,0.55)', border: '1px solid rgba(255,255,255,0.15)' }}>
            <div className="text-white-50 small text-uppercase" style={{ fontSize: '0.7rem', letterSpacing: '0.5px' }}>
              Betting Closes In
            </div>
            <div className="fs-3 fw-bold font-monospace text-warning">{String(remaining).padStart(2, '0')}s</div>
          </div>
        </div>

        <div className="d-flex align-items-center gap-2">
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm text-light rounded-pill px-3"
            onClick={() => setSoundOn((s) => !s)}
            title="Sound On/Off"
          >
            <i className={`fa-solid ${soundOn ? 'fa-volume-high' : 'fa-volume-xmark'}`}></i>
          </button>
          <Link to="/wallet/deposit" className="btn btn-sm btn-success rounded-pill px-3 fw-bold d-flex align-items-center gap-2 shadow-sm">
            <i className="fa-solid fa-wallet"></i>
            <span>₹{Number(balance || 0).toFixed(2)}</span>
            <i className="fa-solid fa-plus-circle small"></i>
          </Link>
        </div>
      </div>

      {msg ? (
        <div className={`alert ${msg.type === 'success' ? 'alert-success' : 'alert-danger'} alert-dismissible fade show rounded-4 py-2 px-3 small mb-2 d-flex align-items-center justify-content-between`}>
          <span>{msg.text}</span>
          <button type="button" className="btn-close btn-sm position-static" onClick={() => setMsg(null)}></button>
        </div>
      ) : null}

      {/* MAIN CASINO GREEN FELT ARENA */}
      <div className="casino-table p-2 p-md-3 mb-2">
        {status?.is_locked ? (
          <div className="dealing-banner">
            <div className="spinner-grow spinner-grow-sm text-warning" role="status"></div>
            <span>
              {allRevealed && status?.winning_side
                ? `ROUND OVER • ${String(status.winning_side).toUpperCase()} WON!`
                : 'BETS CLOSED • DEALING CARDS LIVE'}
            </span>
          </div>
        ) : null}

        {/* CENTER SPOTLIGHT: JOKER CARD */}
        <div className="text-center mb-2 mt-1">
          <div className="joker-spotlight">
            <div className="text-uppercase small fw-bold text-warning mb-2" style={{ letterSpacing: '1px' }}>
              <i className="fa-solid fa-crown me-1 text-warning"></i> THE JOKER CARD (ट्रम्प)
            </div>

            <div className={`playing-card joker-card-lg ${jokerRed ? 'card-red' : 'card-black'}`}>
              <div className="card-corner-top">
                <span>{joker.rank}</span>
                <span>{jokerSym}</span>
              </div>
              <div className="card-center-suit">{jokerSym}</div>
              <div className="card-corner-bottom">
                <span>{joker.rank}</span>
                <span>{jokerSym}</span>
              </div>
            </div>

            <div className="small text-white-50 mt-2">
              Matching rank <strong className="text-warning font-monospace">{joker.rank}</strong> wins the round!
            </div>
          </div>
        </div>

        {/* 50:50 SPLIT ARENA: ANDAR VS BAHAR */}
        <div className="row g-2 mb-2">
          <div className="col-6 col-md-6">
            <div
              className={`bet-box bet-box-andar p-2 p-md-3 h-100 ${selectedSide.bet_selection === 'andar' ? 'selected' : ''}`}
              onClick={() => {
                playChipSound(soundOn);
                setSelectedSide({ bet_type: 'main', bet_selection: 'andar', label: `ANDAR (${mults.andar || '1.95'}X)` });
              }}
            >
              <div className="d-flex align-items-center justify-content-between mb-2">
                <div className="bet-box-title text-danger">
                  <i className="fa-solid fa-arrow-left"></i>
                  <span>ANDAR</span>
                  <span className="hindi d-none d-sm-inline">(अंदर)</span>
                </div>
                <span className="bet-box-multiplier bg-danger text-white">{mults.andar || '1.95'}X</span>
              </div>

              <div className="text-start small text-white-50 mb-1 fw-bold">Cards ({andarCards.length}):</div>
              <div className="cards-rail-wrap mb-2" ref={andarRailRef}>
                {andarCards.length === 0 ? (
                  <div className="text-white-50 small w-100 text-center py-2">Waiting deal</div>
                ) : (
                  andarCards.map((c, idx) => (
                    <div key={idx}>
                      {renderCardHtml(c, allRevealed && status?.winning_side === 'andar' && idx === andarCards.length - 1)}
                    </div>
                  ))
                )}
              </div>

              <div className="d-flex align-items-center justify-content-between mt-2 pt-2 border-top border-secondary border-opacity-25 flex-wrap gap-1">
                <div className="small text-white-50">
                  Status: <span className="fw-bold text-white font-monospace">{status?.is_locked ? 'Dealing' : 'Bet'}</span>
                </div>
                {myAndarAmt > 0 ? (
                  <span className="badge bg-warning text-dark font-monospace">My Bet: ₹{myAndarAmt.toFixed(0)}</span>
                ) : null}
              </div>
            </div>
          </div>

          <div className="col-6 col-md-6">
            <div
              className={`bet-box bet-box-bahar p-2 p-md-3 h-100 ${selectedSide.bet_selection === 'bahar' ? 'selected' : ''}`}
              onClick={() => {
                playChipSound(soundOn);
                setSelectedSide({ bet_type: 'main', bet_selection: 'bahar', label: `BAHAR (${mults.bahar || '1.95'}X)` });
              }}
            >
              <div className="d-flex align-items-center justify-content-between mb-2">
                <div className="bet-box-title text-primary">
                  <span>BAHAR</span>
                  <span className="hindi d-none d-sm-inline">(बाहर)</span>
                  <i className="fa-solid fa-arrow-right"></i>
                </div>
                <span className="bet-box-multiplier bg-primary text-white">{mults.bahar || '1.95'}X</span>
              </div>

              <div className="text-start small text-white-50 mb-1 fw-bold">Cards Dealt ({baharCards.length}):</div>
              <div className="cards-rail-wrap mb-2" ref={baharRailRef}>
                {baharCards.length === 0 ? (
                  <div className="text-white-50 small w-100 text-center py-3">Cards deal starts after betting closes</div>
                ) : (
                  baharCards.map((c, idx) => (
                    <div key={idx}>
                      {renderCardHtml(c, allRevealed && status?.winning_side === 'bahar' && idx === baharCards.length - 1)}
                    </div>
                  ))
                )}
              </div>

              <div className="d-flex align-items-center justify-content-between mt-2 pt-2 border-top border-secondary border-opacity-25 flex-wrap gap-1">
                <div className="small text-white-50">
                  Status: <span className="fw-bold text-white font-monospace">{status?.is_locked ? 'Dealing' : 'Available to Bet'}</span>
                </div>
                {myBaharAmt > 0 ? (
                  <span className="badge bg-warning text-dark font-monospace">My Bet: ₹{myBaharAmt.toFixed(0)}</span>
                ) : null}
              </div>
            </div>
          </div>
        </div>

        {/* SIDE BETS: TOTAL CARDS RANGE */}
        <div className="p-3 rounded-4 mt-2" style={{ background: 'rgba(0, 0, 0, 0.45)', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
          <div className="d-flex align-items-center justify-content-between mb-2">
            <span className="small fw-bold text-warning text-uppercase" style={{ letterSpacing: '0.5px' }}>
              <i className="fa-solid fa-sparkles me-1"></i> Side Bets • Total Cards Dealt Range
            </span>
            <span className="small text-white-50">High Multipliers</span>
          </div>
          <div className="row g-2">
            {sideRanges.map((r) => {
              const amt = activeAmt(r.key);
              return (
                <div key={r.key} className="col">
                  <div
                    className={`side-bet-card ${selectedSide.bet_selection === r.key ? 'selected' : ''}`}
                    onClick={() => {
                      playChipSound(soundOn);
                      setSelectedSide({ bet_type: 'cards_range', bet_selection: r.key, label: `${r.label} (${r.odd}X)` });
                    }}
                  >
                    <div className="small fw-bold text-light">{r.label}</div>
                    <div className="badge bg-warning text-dark font-monospace fw-bold mt-1">{r.odd}X</div>
                    {amt > 0 ? <div className="small text-info fw-bold mt-1">₹{amt.toFixed(0)}</div> : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* BET CONTROLS & CHIP RACK PANEL */}
      <div className="card border-0 shadow-lg rounded-4 p-2 p-md-3 mb-3" style={{ background: 'linear-gradient(135deg, #0d1a2d 0%, #070e1c 100%)', border: '1px solid rgba(255,255,255,0.1)' }}>
        <div className="row g-3 align-items-center">
          <div className="col-12 col-lg-6">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="small fw-bold text-white-50 text-uppercase" style={{ letterSpacing: '0.5px' }}>Select Chip Value:</span>
              <span className="small text-info fw-bold">Selected: ₹{chip}</span>
            </div>
            <div className="d-flex align-items-center gap-2 gap-sm-3 flex-wrap">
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
                  className={`chip-rack-btn ${c.cls} ${chip === c.val ? 'active' : ''}`}
                  onClick={() => {
                    playChipSound(soundOn);
                    setChipValue(c.val);
                  }}
                >
                  {c.lbl}
                </div>
              ))}
            </div>
          </div>

          <div className="col-12 col-lg-6">
            <div className="d-flex align-items-center gap-2 mb-2">
              <div className="input-group input-group-sm">
                <span className="input-group-text bg-dark border-secondary text-white-50">₹</span>
                <input
                  type="number"
                  className="form-control bg-dark text-white border-secondary fw-bold font-monospace"
                  value={chipInput}
                  min={minBet}
                  max={maxBet}
                  onChange={(e) => {
                    setChipInput(e.target.value);
                    const n = Number(e.target.value);
                    if (Number.isFinite(n)) setChip(n);
                  }}
                  onBlur={() => {
                    const n = Math.max(minBet, Math.min(maxBet, Number(chipInput) || minBet));
                    setChipValue(n);
                  }}
                />
              </div>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary rounded-pill px-2 text-white"
                onClick={() => setChipValue(Math.min(maxBet, Math.max(minBet, (Number(chip) || minBet) * 2)))}
              >
                2X
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary rounded-pill px-2 text-white"
                onClick={() => setChipValue(Math.max(minBet, Math.floor((Number(chip) || minBet) / 2)))}
              >
                1/2
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline-danger rounded-pill px-2"
                onClick={() => setChipValue(minBet)}
              >
                Clear
              </button>
            </div>

            <div className="d-flex align-items-center gap-2">
              <div className="p-2 rounded-3 bg-dark border border-secondary border-opacity-50 flex-grow-1 text-center">
                <span className="text-white-50 small">Target:</span>{' '}
                <strong className="text-danger fw-bold text-uppercase">{selectedSide.label}</strong>
              </div>

              {user ? (
                <button
                  type="button"
                  disabled={status?.is_locked}
                  className="btn btn-warning btn-lg rounded-pill px-4 fw-bold shadow-lg flex-shrink-0"
                  onClick={submitBet}
                >
                  <i className="fa-solid fa-bolt me-1"></i> {status?.is_locked ? 'LOCKED' : 'PLACE BET'}
                </button>
              ) : (
                <Link to="/login" className="btn btn-warning btn-lg rounded-pill px-4 fw-bold shadow-lg flex-shrink-0">
                  LOGIN TO PLAY
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 3-TAB NAVIGATION */}
      <div className="card border-0 shadow-lg rounded-4 p-2 mb-3" style={{ background: '#0d1a2d', border: '1px solid rgba(255,255,255,0.1)' }}>
        <ul className="nav nav-pills nav-fill nav-andar-tabs gap-2">
          <li className="nav-item">
            <button className={`nav-link py-2 rounded-3 ${activeTab === 'results' ? 'active' : ''}`} onClick={() => setActiveTab('results')} type="button">
              <i className="fa-solid fa-chart-simple me-2 text-warning"></i> Results &amp; Bead Road
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link py-2 rounded-3 ${activeTab === 'history' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('history');
                loadRoundsHistory();
              }}
              type="button"
            >
              <i className="fa-solid fa-clock-rotate-left me-2 text-info"></i> Rounds History
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link py-2 rounded-3 ${activeTab === 'mybets' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('mybets');
                loadMyBets();
              }}
              type="button"
            >
              <i className="fa-solid fa-receipt me-2 text-success"></i> My Bets{' '}
              {myBets.length > 0 ? <span className="badge bg-success ms-1">{myBets.length}</span> : null}
            </button>
          </li>
        </ul>
      </div>

      {activeTab === 'results' ? (
        <div className="card border-0 shadow-sm rounded-4 p-3 mb-4" style={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.08)' }}>
          <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
            <div>
              <h5 className="mb-0 fw-bold text-white d-flex align-items-center gap-2">
                <i className="fa-solid fa-chart-pie text-warning"></i> Recent Results Bead Road
              </h5>
              <div className="small text-white-50 mt-1">Live outcome road map from recent settled rounds</div>
            </div>
            <div className="d-flex align-items-center gap-3">
              <div className="small text-white">
                <span className="badge bg-danger rounded-circle p-1 me-1">A</span> Andar: <strong className="text-danger">{andarPct}%</strong>
              </div>
              <div className="small text-white">
                <span className="badge bg-primary rounded-circle p-1 me-1">B</span> Bahar: <strong className="text-primary">{baharPct}%</strong>
              </div>
            </div>
          </div>

          <div className="progress mb-3" style={{ height: '10px', background: 'rgba(255,255,255,0.1)', borderRadius: '10px' }}>
            <div className="progress-bar bg-danger" style={{ width: `${andarPct}%` }}></div>
            <div className="progress-bar bg-primary" style={{ width: `${baharPct}%` }}></div>
          </div>

          <div className="d-flex align-items-center gap-2 flex-wrap">
            {recentHistory.length === 0 ? (
              <div className="text-white-50 small py-2">No completed rounds recorded yet.</div>
            ) : (
              recentHistory.map((rh) => (
                <div
                  key={rh.round_id}
                  className={`road-circle ${rh.winning_side === 'andar' ? 'road-circle-andar' : 'road-circle-bahar'}`}
                  title={`Round #${rh.round_id} (${rh.winning_side?.toUpperCase()})`}
                >
                  {rh.winning_side === 'andar' ? 'A' : 'B'}
                </div>
              ))
            )}
          </div>
        </div>
      ) : activeTab === 'history' ? (
        <div className="card border-0 shadow-sm rounded-4 p-3 mb-4" style={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.08)' }}>
          <div className="table-responsive">
            <table className="table table-dark table-hover align-middle mb-0" style={{ background: 'transparent' }}>
              <thead className="text-white-50 small text-uppercase">
                <tr>
                  <th>Round ID</th>
                  <th>Joker Card</th>
                  <th>Winning Side</th>
                  <th>Winning Card</th>
                  <th>Total Dealt</th>
                  <th>Time (IST)</th>
                </tr>
              </thead>
              <tbody>
                {roundsHistory.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-4 text-white-50">
                      No completed rounds yet.
                    </td>
                  </tr>
                ) : (
                  roundsHistory.map((r) => (
                    <tr key={r.round_id}>
                      <td className="font-monospace text-warning">#{r.round_id}</td>
                      <td className="font-monospace fw-bold">{r.joker_card || '-'}</td>
                      <td>
                        <span className={`badge text-uppercase ${r.winning_side === 'andar' ? 'bg-danger' : 'bg-primary'}`}>
                          {r.winning_side}
                        </span>
                      </td>
                      <td className="font-monospace">{r.winning_card || r.joker_card || '-'}</td>
                      <td>{r.total_cards_dealt || 0} Cards</td>
                      <td className="small text-white-50">{fmtIst(r.created_at)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="card border-0 shadow-sm rounded-4 p-3 mb-4" style={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.08)' }}>
          {/* 4-Card Stats Ribbon */}
          <div className="row g-2 mb-3">
            <div className="col-6 col-md-3">
              <div className="p-2 px-3 rounded-3 bg-dark border border-secondary border-opacity-25">
                <div className="small text-white-50">Total Bets</div>
                <div className="fw-bold text-white font-monospace">{myStats.total_bets}</div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="p-2 px-3 rounded-3 bg-dark border border-secondary border-opacity-25">
                <div className="small text-white-50">Wagered</div>
                <div className="fw-bold text-warning font-monospace">₹{Number(myStats.total_wagered || 0).toFixed(2)}</div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="p-2 px-3 rounded-3 bg-dark border border-secondary border-opacity-25">
                <div className="small text-white-50">Won</div>
                <div className="fw-bold text-success font-monospace">₹{Number(myStats.total_won || 0).toFixed(2)}</div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="p-2 px-3 rounded-3 bg-dark border border-secondary border-opacity-25 d-flex justify-content-between align-items-center">
                <div>
                  <div className="small text-white-50">Net P/L</div>
                  <div className={`fw-bold font-monospace ${myStats.net_profit >= 0 ? 'text-success' : 'text-danger'}`}>
                    {myStats.net_profit >= 0 ? '+' : '-'}₹{Math.abs(Number(myStats.net_profit || 0)).toFixed(2)}
                  </div>
                </div>
                <Link to="/wallet/transactions" className="btn btn-sm btn-outline-info rounded-pill py-0 px-2" style={{ fontSize: '0.7rem' }}>
                  Passbook
                </Link>
              </div>
            </div>
          </div>

          <div className="table-responsive">
            <table className="table table-dark table-hover align-middle mb-0" style={{ background: 'transparent' }}>
              <thead className="text-white-50 small text-uppercase">
                <tr>
                  <th>Round ID</th>
                  <th>Market</th>
                  <th>Selection</th>
                  <th>Stake</th>
                  <th>Winnings</th>
                  <th>Status</th>
                  <th>Time (IST)</th>
                </tr>
              </thead>
              <tbody>
                {myBets.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-4 text-white-50">
                      No Andar Bahar bets placed yet.
                    </td>
                  </tr>
                ) : (
                  myBets.map((b) => (
                    <tr key={b.id}>
                      <td className="font-monospace text-warning">{b.round_id}</td>
                      <td className="text-uppercase small text-white-50">{b.bet_type}</td>
                      <td className="text-uppercase fw-bold">{b.bet_selection}</td>
                      <td className="font-monospace">₹{Number(b.amount).toFixed(2)}</td>
                      <td className="font-monospace text-success">
                        {b.status === 'won' ? `+₹${Number(b.win_amount).toFixed(2)}` : '₹0.00'}
                      </td>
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
        </div>
      )}

      {/* #winCelebrationModal */}
      {winModal ? (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.72)' }} onClick={() => setWinModal(null)}>
          <div className="modal-dialog modal-dialog-centered modal-sm" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content text-center border-0 rounded-4 shadow-lg overflow-hidden" style={{ background: 'linear-gradient(135deg, #064e3b, #0f172a)', color: '#fff' }}>
              <div className="modal-body p-4">
                <div className="display-4 text-warning mb-2">
                  <i className="fa-solid fa-crown"></i>
                </div>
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
      ) : null}
    </div>
  );
}
