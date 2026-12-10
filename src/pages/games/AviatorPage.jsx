import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { io } from 'socket.io-client';
import BetPanel from '../../components/BetPanel';
import FlightStage from '../../components/FlightStage';
import { GameMaintenanceBanner, useGameActive } from '../../components/GameGuard';
import RoomSidebar from '../../components/RoomSidebar';
import { useAuth } from '../../context/AuthContext';
import { AVIATOR_CSS } from '../../styles/aviatorCss';
import { API_BASE, apiFetch, getToken } from '../../utils/api';
import {
  initAudio,
  playBeep,
  playCashoutSound,
  playCrashSound,
  playTakeoffSound,
} from '../../utils/sound';

const INITIAL_SLOT = (defaultAmt, defaultAuto) => ({
  betId: null,
  amount: defaultAmt,
  autoEnabled: false,
  autoValue: defaultAuto,
  isBetPlaced: false,
  isCashedOut: false,
  winAmount: 0,
  cashoutMultiplier: 0,
  loading: false,
});

export default function AviatorPage() {
  const { user, balance, setBalance } = useAuth();
  const [soundEnabled, setSoundEnabled] = useState(
    () => localStorage.getItem('aviator_sound') !== 'false'
  );
  const [roundId, setRoundId] = useState('---');
  const [isActive, setIsActive] = useState(true);
  const [gameState, setGameState] = useState('betting');
  const [currentMultiplier, setCurrentMultiplier] = useState(1.0);
  const [crashMultiplier, setCrashMultiplier] = useState(null);
  const [flightElapsedSeconds, setFlightElapsedSeconds] = useState(0);
  const [remainingBettingSeconds, setRemainingBettingSeconds] = useState(7.0);
  const [bettingDuration, setBettingDuration] = useState(7);
  const [remainingCooldownSeconds, setRemainingCooldownSeconds] = useState(0);
  const [minBet, setMinBet] = useState(10);
  const [maxBet, setMaxBet] = useState(50000);
  const [recentMultipliers, setRecentMultipliers] = useState([1.15, 2.4, 12.5]);
  const [roomBets, setRoomBets] = useState([]);
  const [roundPlayersCount, setRoundPlayersCount] = useState(null);
  const [roundTotalPool, setRoundTotalPool] = useState(null);
  const [myBetsData, setMyBetsData] = useState(null);

  const [slots, setSlots] = useState({
    1: INITIAL_SLOT(50, '2.00'),
    2: INITIAL_SLOT(100, '3.00'),
  });
  const [winBanner, setWinBanner] = useState(null);
  const [isShaking, setIsShaking] = useState(false);
  const [toast, setToast] = useState(null);
  const [rulesOpen, setRulesOpen] = useState(false);

  const soundRef = useRef(soundEnabled);
  const prevStateRef = useRef('betting');
  const roundIdRef = useRef('---');
  const slotsRef = useRef(slots);
  const userRef = useRef(user);
  const gameStateRef = useRef(gameState);
  const flightElapsedRef = useRef(0);
  const currentMultRef = useRef(1.0);
  const toastTimerRef = useRef(null);
  const cashoutInFlightRef = useRef(new Set());
  const gameAllowed = useGameActive('aviator', !isActive);

  useEffect(() => {
    soundRef.current = soundEnabled;
    localStorage.setItem('aviator_sound', String(soundEnabled));
  }, [soundEnabled]);
  useEffect(() => {
    slotsRef.current = slots;
  }, [slots]);
  useEffect(() => {
    userRef.current = user;
  }, [user]);
  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3500);
  }, []);

  const triggerWinBanner = useCallback((amount, multiplier) => {
    setWinBanner({ amount, multiplier });
    setTimeout(() => setWinBanner(null), 3600);
  }, []);

  const loadMyBets = useCallback(async () => {
    if (!getToken()) return;
    const { ok, data } = await apiFetch('/api/aviator/my-bets');
    if (ok && data.success) setMyBetsData(data);
  }, []);

  const syncMyActiveBets = useCallback((activeBets) => {
    if (!Array.isArray(activeBets)) return;
    setSlots((prev) => {
      const next = { ...prev };
      activeBets.forEach((bet) => {
        const s = bet.bet_slot;
        if (!next[s]) return;
        if (bet.status === 'pending') {
          next[s] = {
            ...next[s],
            betId: bet.id,
            amount: bet.amount,
            autoEnabled: Boolean(bet.auto_cashout),
            autoValue: bet.auto_cashout ? Number(bet.auto_cashout).toFixed(2) : next[s].autoValue,
            isBetPlaced: true,
            isCashedOut: false,
          };
        } else if (bet.status === 'cashed_out') {
          next[s] = {
            ...next[s],
            betId: bet.id,
            amount: bet.amount,
            isBetPlaced: true,
            isCashedOut: true,
            winAmount: bet.win_amount,
            cashoutMultiplier: bet.cashout_multiplier,
          };
        }
      });
      return next;
    });
  }, []);

  const applyServerSnapshot = useCallback(
    (data) => {
      if (!data || !data.success) return;
      if (typeof data.is_active === 'boolean') setIsActive(data.is_active);
      if (data.min_bet) setMinBet(data.min_bet);
      if (data.max_bet) setMaxBet(data.max_bet);
      if (data.betting_duration) setBettingDuration(data.betting_duration);
      if (data.recent_multipliers?.length) setRecentMultipliers(data.recent_multipliers);
      if (data.room_bets) setRoomBets(data.room_bets);
      if (data.round_players_count) setRoundPlayersCount(data.round_players_count);
      if (data.round_total_pool) setRoundTotalPool(data.round_total_pool);

      if (data.round_id !== roundIdRef.current) {
        roundIdRef.current = data.round_id;
        setRoundId(data.round_id);
        setCrashMultiplier(null);
        setFlightElapsedSeconds(0);
        setCurrentMultiplier(1.0);
        setSlots((prev) => ({
          1: { ...prev[1], betId: null, isBetPlaced: false, isCashedOut: false, winAmount: 0, cashoutMultiplier: 0 },
          2: { ...prev[2], betId: null, isBetPlaced: false, isCashedOut: false, winAmount: 0, cashoutMultiplier: 0 },
        }));
      }

      const oldState = prevStateRef.current;
      const newState = data.status;
      if (oldState !== newState) {
        prevStateRef.current = newState;
        if (newState === 'flying') playTakeoffSound(soundRef.current);
        else if (newState === 'crashed') {
          playCrashSound(soundRef.current);
          setIsShaking(true);
          setTimeout(() => setIsShaking(false), 450);
          if (userRef.current) loadMyBets();
        }
      }

      setGameState(newState);
      if (newState === 'flying') {
        const srvElapsed = Number(data.flight_elapsed_seconds || 0);
        const srvMult = Number(data.current_multiplier || 1.0);
        flightElapsedRef.current = Math.max(flightElapsedRef.current, srvElapsed);
        const mergedMult = Math.max(currentMultRef.current, srvMult);
        currentMultRef.current = mergedMult;
        setFlightElapsedSeconds(flightElapsedRef.current);
        setCurrentMultiplier(mergedMult);
      } else if (newState === 'crashed') {
        const cm = Number(data.crash_multiplier || data.current_multiplier || 1.0);
        currentMultRef.current = cm;
        setCrashMultiplier(cm);
        setCurrentMultiplier(cm);
        setRemainingCooldownSeconds(Number(data.remaining_cooldown_seconds || 0));
      } else {
        flightElapsedRef.current = 0;
        currentMultRef.current = 1.0;
        setRemainingBettingSeconds(Number(data.remaining_betting_seconds || 0));
        setCurrentMultiplier(1.0);
      }

      if (typeof data.balance === 'number' && userRef.current) setBalance(data.balance);
      if (data.my_active_bets?.length) syncMyActiveBets(data.my_active_bets);
    },
    [loadMyBets, setBalance, syncMyActiveBets]
  );

  const fetchLiveStatus = useCallback(async () => {
    try {
      const { ok, data } = await apiFetch('/api/aviator/status');
      if (ok && data.success) applyServerSnapshot(data);
    } catch {
      // ignore
    }
  }, [applyServerSnapshot]);

  useEffect(() => {
    const unlock = () => initAudio();
    ['click', 'touchstart', 'keydown'].forEach((ev) => document.addEventListener(ev, unlock, { once: true }));
    if (user) loadMyBets();
  }, [user, loadMyBets]);

  useEffect(() => {
    fetchLiveStatus();
    const socket = io(API_BASE || undefined, { transports: ['websocket', 'polling'] });
    socket.on('aviator:state', applyServerSnapshot);
    const poll = setInterval(fetchLiveStatus, 1000);
    return () => {
      socket.disconnect();
      clearInterval(poll);
    };
  }, [applyServerSnapshot, fetchLiveStatus]);

  const executeCashout = useCallback(
    async (slot) => {
      if (cashoutInFlightRef.current.has(slot)) return;
      cashoutInFlightRef.current.add(slot);
      setSlots((prev) => ({ ...prev, [slot]: { ...prev[slot], loading: true } }));
      try {
        const { ok, data } = await apiFetch('/api/aviator/cashout', {
          method: 'POST',
          body: JSON.stringify({ bet_slot: slot }),
        });
        if (ok && data.success) {
          playCashoutSound(soundRef.current);
          setBalance(data.new_balance);
          setSlots((prev) => ({
            ...prev,
            [slot]: { ...prev[slot], loading: false, isCashedOut: true, winAmount: data.win_amount, cashoutMultiplier: data.multiplier },
          }));
          triggerWinBanner(data.win_amount, data.multiplier);
          showToast(`WON ₹${Number(data.win_amount).toFixed(2)} at ${Number(data.multiplier).toFixed(2)}x!`, 'success');
          loadMyBets();
        } else {
          setSlots((prev) => ({ ...prev, [slot]: { ...prev[slot], loading: false } }));
          showToast(data.message || 'Could not cash out', 'error');
        }
      } catch {
        setSlots((prev) => ({ ...prev, [slot]: { ...prev[slot], loading: false } }));
      } finally {
        cashoutInFlightRef.current.delete(slot);
      }
    },
    [loadMyBets, setBalance, showToast, triggerWinBanner]
  );

  useEffect(() => {
    const ticker = setInterval(() => {
      if (gameStateRef.current === 'flying') {
        const nextElapsed = flightElapsedRef.current + 0.05;
        flightElapsedRef.current = nextElapsed;
        const computed = Math.round(Math.exp(0.065 * nextElapsed) * 100) / 100;
        const nextMult = Math.max(1.0, computed);
        currentMultRef.current = nextMult;
        setFlightElapsedSeconds(nextElapsed);
        setCurrentMultiplier(nextMult);
        [1, 2].forEach((slot) => {
          const s = slotsRef.current[slot];
          if (s.isBetPlaced && !s.isCashedOut && !s.loading && s.autoEnabled && Number(s.autoValue) >= 1.01 && nextMult >= Number(s.autoValue)) {
            executeCashout(slot);
          }
        });
      } else if (gameStateRef.current === 'betting') {
        setRemainingBettingSeconds((prev) => Math.max(0, prev - 0.05));
      } else if (gameStateRef.current === 'crashed') {
        setRemainingCooldownSeconds((prev) => Math.max(0, prev - 0.05));
      }
    }, 50);
    return () => clearInterval(ticker);
  }, [executeCashout]);

  const handleSlotAction = async (slot) => {
    if (!user) {
      showToast('Please login first to place bets.', 'warning');
      return;
    }
    const slotData = slots[slot];
    if (gameState === 'flying' && slotData.isBetPlaced && !slotData.isCashedOut) {
      await executeCashout(slot);
      return;
    }
    if (gameState === 'betting' && slotData.isBetPlaced && slotData.betId) {
      setSlots((prev) => ({ ...prev, [slot]: { ...prev[slot], loading: true } }));
      const { ok, data } = await apiFetch('/api/aviator/cancel-bet', {
        method: 'POST',
        body: JSON.stringify({ bet_id: slotData.betId }),
      });
      if (ok && data.success) {
        setBalance(data.new_balance);
        setSlots((prev) => ({ ...prev, [slot]: { ...prev[slot], betId: null, isBetPlaced: false, loading: false } }));
        showToast('Bet cancelled & refunded!', 'success');
        loadMyBets();
      } else {
        setSlots((prev) => ({ ...prev, [slot]: { ...prev[slot], loading: false } }));
        showToast(data.message || 'Could not cancel', 'error');
      }
      return;
    }
    if (gameState === 'betting' && !slotData.isBetPlaced) {
      const amount = Number(slotData.amount) || 0;
      const autoCashout = slotData.autoEnabled ? Number(slotData.autoValue) || null : null;
      if (amount < minBet || amount > maxBet) {
        showToast(`Bet must be between ₹${minBet} and ₹${maxBet}.`, 'warning');
        return;
      }
      setSlots((prev) => ({ ...prev, [slot]: { ...prev[slot], loading: true } }));
      const { ok, data } = await apiFetch('/api/aviator/place-bet', {
        method: 'POST',
        body: JSON.stringify({ bet_slot: slot, amount, auto_cashout: autoCashout }),
      });
      if (ok && data.success) {
        playBeep(soundEnabled, 880, 0.1);
        setBalance(data.new_balance);
        setSlots((prev) => ({
          ...prev,
          [slot]: { ...prev[slot], betId: data.bet.id, isBetPlaced: true, isCashedOut: false, loading: false },
        }));
        showToast(data.message, 'success');
        loadMyBets();
      } else {
        setSlots((prev) => ({ ...prev, [slot]: { ...prev[slot], loading: false } }));
        showToast(data.message || 'Bet failed', 'error');
      }
      return;
    }
    showToast('Wait for the next round.', 'warning');
  };

  if (!gameAllowed) {
    return <GameMaintenanceBanner gameName="Aviator Live Crash" />;
  }

  return (
    <div className="container-fluid aviator-wrapper px-2 px-md-4 pt-1 pt-md-3">
      <style>{AVIATOR_CSS}</style>

      {/* Top Navigation & Brand */}
      <div className="aviator-nav-bar d-flex flex-wrap justify-content-between align-items-center mb-2 mb-md-3 gap-2">
        <div className="d-flex align-items-center gap-3">
          <div className="logo-badge">
            <i className="fa-solid fa-plane-departure plane-icon-glow fs-4"></i>
            <span className="text-white">AVIATOR</span>
            <span className="badge bg-danger rounded-pill px-2 py-1" style={{ fontSize: '0.65rem' }}>
              LIVE CRASH
            </span>
          </div>
          <div className="d-none d-sm-block text-secondary small ms-2">
            ROUND: <span className="text-warning font-monospace fw-bold">{roundId}</span>
          </div>
        </div>

        <div className="d-flex align-items-center gap-2 flex-wrap">
          <Link
            to={user ? '/wallet/deposit' : '/login'}
            className="btn btn-sm border-success text-success fw-bold rounded-pill px-2 px-sm-3 font-monospace d-inline-flex align-items-center gap-1"
            style={{ background: 'rgba(16, 185, 129, 0.12)', fontSize: '0.78rem' }}
            title="Available Wallet Balance"
          >
            <i className="fa-solid fa-wallet"></i>
            <span>₹{Number(user ? balance : 0).toFixed(2)}</span>
          </Link>
          <button
            type="button"
            onClick={() => setSoundEnabled((v) => !v)}
            className="btn btn-sm btn-dark border-secondary rounded-pill px-3"
            title="Toggle Audio"
          >
            <i className={`fa-solid ${soundEnabled ? 'fa-volume-high text-warning' : 'fa-volume-xmark text-secondary'}`}></i>
          </button>
          <button
            type="button"
            onClick={() => setRulesOpen(true)}
            className="btn btn-sm btn-dark border-secondary rounded-pill px-3"
          >
            <i className="fa-solid fa-circle-question me-1 text-info"></i> How To Play
          </button>
        </div>
      </div>

      {!isActive && (
        <div className="alert alert-warning rounded-3 py-2 px-3 small mb-3 d-flex align-items-center gap-2">
          <i className="fa-solid fa-triangle-exclamation"></i>
          <span>Aviator is temporarily paused by admin.</span>
        </div>
      )}

      {/* History Multipliers Bar */}
      <div className="history-strip-container mb-2 mb-md-3">
        <span className="text-secondary small fw-bold me-1 flex-shrink-0">
          <i className="fa-solid fa-clock-rotate-left me-1"></i> HISTORY:
        </span>
        <div className="d-flex align-items-center gap-2">
          {recentMultipliers.map((m, idx) => {
            const val = Number(m);
            const pillClass = val >= 10.0 ? 'pill-high' : val >= 2.0 ? 'pill-mid' : 'pill-low';
            return (
              <span key={`${val}-${idx}`} className={`mult-pill ${pillClass}`}>
                {val.toFixed(2)}x
              </span>
            );
          })}
        </div>
      </div>

      {/* Main Arena Layout */}
      <div className="row g-2 g-md-3">
        <div className="col-lg-8">
          <FlightStage
            gameState={gameState}
            currentMultiplier={currentMultiplier}
            crashMultiplier={crashMultiplier}
            flightElapsedSeconds={flightElapsedSeconds}
            remainingBettingSeconds={remainingBettingSeconds}
            bettingDuration={bettingDuration}
            remainingCooldownSeconds={remainingCooldownSeconds}
            winBanner={winBanner}
            isShaking={isShaking}
          />

          <div className="row g-2 g-md-3">
            <div className="col-6">
              <BetPanel
                slot={1}
                slotState={slots[1]}
                gameState={gameState}
                currentMultiplier={currentMultiplier}
                minBet={minBet}
                maxBet={maxBet}
                presetChips={[20, 50, 100, 500]}
                onAmountChange={(slot, amt) => setSlots((p) => ({ ...p, [slot]: { ...p[slot], amount: amt } }))}
                onAutoToggle={(slot, chk) => setSlots((p) => ({ ...p, [slot]: { ...p[slot], autoEnabled: chk } }))}
                onAutoValueChange={(slot, val) => setSlots((p) => ({ ...p, [slot]: { ...p[slot], autoValue: val } }))}
                onAction={handleSlotAction}
              />
            </div>

            <div className="col-6">
              <BetPanel
                slot={2}
                slotState={slots[2]}
                gameState={gameState}
                currentMultiplier={currentMultiplier}
                minBet={minBet}
                maxBet={maxBet}
                presetChips={[50, 100, 200, 1000]}
                onAmountChange={(slot, amt) => setSlots((p) => ({ ...p, [slot]: { ...p[slot], amount: amt } }))}
                onAutoToggle={(slot, chk) => setSlots((p) => ({ ...p, [slot]: { ...p[slot], autoEnabled: chk } }))}
                onAutoValueChange={(slot, val) => setSlots((p) => ({ ...p, [slot]: { ...p[slot], autoValue: val } }))}
                onAction={handleSlotAction}
              />
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <RoomSidebar
            roomBets={roomBets}
            roundId={roundId}
            roundPlayersCount={roundPlayersCount}
            roundTotalPool={roundTotalPool}
            gameState={gameState}
            isAuthenticated={Boolean(user)}
            myBetsData={myBetsData}
            onLoadMyBets={loadMyBets}
          />
        </div>
      </div>

      {/* Rules Modal */}
      {rulesOpen && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.65)' }} tabIndex="-1" onClick={() => setRulesOpen(false)}>
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content modal-content-dark p-3">
              <div className="modal-header border-secondary">
                <h5 className="modal-title fw-bold">
                  <i className="fa-solid fa-plane-departure text-danger me-2"></i> How To Play Aviator
                </h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setRulesOpen(false)}></button>
              </div>
              <div className="modal-body text-light small" style={{ lineHeight: 1.7 }}>
                <ol className="ps-3 mb-0">
                  <li className="mb-2">
                    <strong>Place Your Bet:</strong> Choose a stake (₹{minBet} to ₹{maxBet}) during the 7-second countdown window. You can place up to 2 simultaneous bets.
                  </li>
                  <li className="mb-2">
                    <strong>Watch the Plane Fly:</strong> Once takeoff starts, the multiplier increases starting from <span className="text-info fw-bold">1.00x</span> upwards.
                  </li>
                  <li className="mb-2">
                    <strong>Cash Out in Time:</strong> Press the orange <span className="text-warning fw-bold">CASH OUT</span> button before the plane flies away to win <code>Stake &times; Multiplier</code> instantly!
                  </li>
                  <li className="mb-2">
                    <strong>Auto Cashout:</strong> Enable the Auto switch and set a target multiplier (e.g., 2.00x) to automatically secure your profit!
                  </li>
                  <li className="mb-0">
                    <strong>Flew Away:</strong> If the plane flies away before you cash out, the stake for that panel is lost and a fresh round starts shortly.
                  </li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          className="av-toast"
          style={{
            display: 'flex',
            background: toast.type === 'success' ? '#064e3b' : toast.type === 'error' ? '#7f1d1d' : '#1e293b',
            color: toast.type === 'success' ? '#a7f3d0' : toast.type === 'error' ? '#fecaca' : '#f8fafc',
          }}
        >
          <i
            className={`fa-solid fs-5 ${toast.type === 'success'
              ? 'fa-circle-check text-success'
              : toast.type === 'error'
                ? 'fa-circle-xmark text-danger'
                : 'fa-circle-info text-info'
              }`}
          ></i>
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
