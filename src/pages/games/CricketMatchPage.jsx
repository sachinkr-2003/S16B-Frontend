import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { GameMaintenanceBanner, RoundPlayersBadge, useGameActive } from '../../components/GameGuard';
import { useAuth } from '../../context/AuthContext';
import { CRICKET_MATCH_CSS } from '../../styles/cricketMatchCss';
import { apiFetch } from '../../utils/api';

export default function CricketMatchPage() {
  const { id } = useParams();
  const { user, setBalance } = useAuth();
  const [match, setMatch] = useState(null);
  const [myBets, setMyBets] = useState([]);
  const [marketFilter, setMarketFilter] = useState('all');
  const [slip, setSlip] = useState(null);
  const [stake, setStake] = useState(500);
  const [msg, setMsg] = useState(null);
  const [loading, setLoading] = useState(false);
  const [flashMap, setFlashMap] = useState({});
  const [inactiveMsg, setInactiveMsg] = useState('');

  const prevOddsRef = useRef({});
  const gameAllowed = useGameActive('cricket', Boolean(inactiveMsg));

  const loadMatch = useCallback(async () => {
    const { ok, status: code, data } = await apiFetch(`/api/sports/cricket/match/${id}`);
    if (code === 403 && data?.game_inactive) {
      setInactiveMsg(data.message || 'Cricket Exchange is currently paused.');
      return;
    }
    if (ok && data.success) {
      setInactiveMsg('');
      const nextMatch = data.match;
      // Track odds changes for flash animations
      const flashes = {};
      (nextMatch?.markets || []).forEach((mk) => {
        (mk.runners || []).forEach((r) => {
          const prev = prevOddsRef.current[r.id];
          if (prev) {
            if (r.back_odds > prev.back) flashes[`${r.id}_back`] = 'odds-flash-up';
            else if (r.back_odds < prev.back) flashes[`${r.id}_back`] = 'odds-flash-down';
            if (r.lay_odds > prev.lay) flashes[`${r.id}_lay`] = 'odds-flash-up';
            else if (r.lay_odds < prev.lay) flashes[`${r.id}_lay`] = 'odds-flash-down';
          }
          prevOddsRef.current[r.id] = { back: r.back_odds, lay: r.lay_odds };
        });
      });
      if (Object.keys(flashes).length > 0) {
        setFlashMap(flashes);
        setTimeout(() => setFlashMap({}), 650);
      }

      setMatch(nextMatch);
      setMyBets(data.my_bets || []);
      if (user && typeof data.user_balance === 'number') setBalance(data.user_balance);
    }
  }, [id, setBalance, user]);

  useEffect(() => {
    loadMatch();
    const poll = setInterval(loadMatch, 2500);
    return () => clearInterval(poll);
  }, [loadMatch]);

  const placeBet = async () => {
    if (!user) {
      setMsg({ type: 'error', text: 'Please login first.' });
      return;
    }
    if (!slip) return;
    const sNum = Number(stake);
    if (!Number.isFinite(sNum) || sNum < 10 || sNum > 100000) {
      setMsg({ type: 'error', text: 'Stake must be between ₹10 and ₹1,00,000.' });
      return;
    }
    setLoading(true);
    setMsg(null);
    try {
      const { ok, data } = await apiFetch('/api/sports/cricket/place-bet', {
        method: 'POST',
        body: JSON.stringify({
          runner_id: slip.runner.id,
          stake: sNum,
          bet_type: slip.betType,
        }),
      });
      setMsg({ type: ok && data.success ? 'success' : 'error', text: data.message });
      if (ok && data.success) {
        setBalance(data.new_balance);
        setSlip(null);
        loadMatch();
      }
    } finally {
      setLoading(false);
    }
  };

  if (!gameAllowed) {
    return <GameMaintenanceBanner gameName="Cricket Live Arena" message={inactiveMsg} />;
  }

  if (!match) {
    return (
      <div className="container py-5 text-center text-white-50">
        <style>{CRICKET_MATCH_CSS}</style>
        Loading match arena...
      </div>
    );
  }

  const meta = match.meta_data || {};
  const inPlay = Boolean(meta.ball_in_play);
  const ballCd = meta.ball_countdown ?? meta.countdown ?? 0;
  const striker = meta.batsman_striker || meta.striker || '-';
  const nonStriker = meta.batsman_non_striker || meta.non_striker || '-';
  const bowler = meta.current_bowler || meta.bowler || '-';
  const commentary = meta.last_ball_commentary || match.current_summary;

  const markets = (match.markets || []).filter((mk) => {
    if (marketFilter === 'all') return true;
    if (marketFilter === 'specials') return ['session_runs', 'over_runs', 'over_odd_even', 'tied_match'].includes(mk.market_type);
    return mk.market_type === marketFilter;
  });

  const stakeNum = Number(stake || 0);
  const potentialProfit = slip ? (stakeNum * (Number(slip.odds) - 1)).toFixed(2) : '0.00';
  const potentialReturn = slip ? (stakeNum * Number(slip.odds)).toFixed(2) : '0.00';

  const slipPanelContent = (
    <div>
      <h6 className="fw-bold text-white border-bottom border-secondary pb-2 mb-3 d-flex justify-content-between align-items-center">
        <span>
          <i className="fa-solid fa-ticket text-info me-2"></i>Exchange Bet Slip
        </span>
        {slip && (
          <button type="button" className="btn-close btn-close-white btn-sm d-lg-none" onClick={() => setSlip(null)}></button>
        )}
      </h6>

      {slip ? (
        <div>
          <div className="p-2 rounded-3 mb-3" style={{ background: slip.betType === 'back' ? 'rgba(114, 187, 239, 0.15)' : 'rgba(250, 169, 186, 0.15)' }}>
            <div className="small text-white-50">{slip.market.market_name}</div>
            <div className="fw-bold text-white">
              {slip.runner.runner_name} ({slip.betType.toUpperCase()} @ {slip.odds})
            </div>
          </div>

          <label className="small text-white-50 fw-bold mb-1">Stake (₹10 – ₹1,00,000)</label>
          <input
            type="number"
            className="form-control bg-dark text-white border-secondary font-monospace mb-2"
            value={stake}
            min={10}
            max={100000}
            onChange={(e) => setStake(e.target.value)}
          />

          <div className="d-flex gap-1 mb-3 flex-wrap">
            {[100, 500, 1000, 5000, 10000, 25000].map((v) => (
              <button
                key={v}
                type="button"
                className="btn btn-sm btn-outline-secondary text-white"
                onClick={() => setStake((s) => Math.min(100000, Number(s || 0) + v))}
              >
                +{v >= 1000 ? `${v / 1000}K` : v}
              </button>
            ))}
          </div>

          <div className="d-flex justify-content-between small mb-1">
            <span className="text-white-50">Estimated Profit:</span>
            <span className="fw-bold text-success font-monospace">+₹{potentialProfit}</span>
          </div>
          <div className="d-flex justify-content-between small mb-3">
            <span className="text-white-50">Total Return:</span>
            <span className="fw-bold text-info font-monospace">₹{potentialReturn}</span>
          </div>

          <div className="d-flex gap-2">
            <button type="button" className="btn btn-outline-secondary btn-sm flex-fill" onClick={() => setSlip(null)}>
              Cancel
            </button>
            <button type="button" disabled={loading} className="btn btn-success btn-sm flex-fill fw-bold" onClick={placeBet}>
              {loading ? 'Placing...' : 'Place Bet'}
            </button>
          </div>
        </div>
      ) : (
        <div className="text-center py-4 text-white-50 small">
          Click any <strong>Back</strong> or <strong>Lay</strong> odd button on a market to prepare your bet slip.
        </div>
      )}

      <hr className="border-secondary my-3" />
      <h6 className="fw-bold text-white-50 small text-uppercase mb-2">My Match Bets ({myBets.length})</h6>
      {myBets.length === 0 ? (
        <div className="small text-white-50">No bets placed on this match yet.</div>
      ) : (
        <div className="d-flex flex-column gap-2" style={{ maxHeight: '280px', overflowY: 'auto' }}>
          {myBets.map((b) => (
            <div key={b.id} className="p-2 rounded bg-dark border border-secondary border-opacity-25 small">
              <div className="d-flex justify-content-between text-white-50" style={{ fontSize: '0.7rem' }}>
                <span className="font-monospace">{b.bet_id}</span>
                <span>{b.market_name}</span>
              </div>
              <div className="fw-bold text-white">
                {b.bet_type?.toUpperCase()} {b.runner_name} @ {b.odds}
              </div>
              <div className="d-flex justify-content-between font-monospace small mt-1">
                <span className="text-warning">Stake: ₹{Number(b.stake || 0).toFixed(2)}</span>
                <span className="text-info">Ret: ₹{Number(b.potential_payout || 0).toFixed(2)}</span>
                <span className={`fw-bold text-uppercase ${b.status === 'won' ? 'text-success' : b.status === 'lost' ? 'text-danger' : 'text-warning'}`}>
                  {b.status === 'won' ? `+₹${Number(b.win_amount || 0).toFixed(2)}` : b.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="match-arena-wrapper py-3">
      <style>{CRICKET_MATCH_CSS}</style>

      <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
        <Link to="/sports/cricket" className="btn btn-sm btn-outline-secondary rounded-pill px-3 py-1 font-monospace">
          &larr; Back to Cricket Lobby
        </Link>
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <RoundPlayersBadge gameKey="cricket_match" roundId={id || match?.id || 'match'} />
          <span className="badge bg-success bg-opacity-25 text-success border border-success border-opacity-50 px-3 py-1 rounded-pill small font-monospace">
            <span className="radar-pulse-dot me-1"></span> LIVE TICKER: SYNCED
          </span>
        </div>
      </div>

      {/* Match Live Scoreboard Arena Banner */}
      <div className="arena-hero-banner mb-4">
        <div className="d-flex flex-wrap align-items-center justify-content-between pb-3 mb-3 border-bottom border-white border-opacity-10 gap-2">
          <div>
            <span className={`badge ${match.is_live ? 'bg-danger' : 'bg-info text-dark'} rounded-pill px-3 py-1 fw-bold`}>
              {inPlay ? 'BALL IN PLAY' : match.status?.toUpperCase()}
            </span>
            <span className="text-white-50 ms-2 small fw-bold">{match.series_name}</span>
          </div>
          <div className="text-white-50 small">
            <i className="fa-solid fa-location-dot me-1 text-danger"></i> {match.venue}
          </div>
        </div>

        <div className="row align-items-center py-2 g-3">
          <div className="col-md-5">
            <div className="d-flex align-items-center justify-content-between p-3 rounded-4" style={{ background: 'rgba(15, 23, 42, 0.75)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div>
                <span className="h5 fw-bold text-white mb-0">{match.team_a}</span>
                <span className="badge bg-dark text-white-50 ms-1 font-monospace small">{match.team_a_short}</span>
              </div>
              <div className="h4 fw-bold font-monospace text-success mb-0">{match.score_team_a || 'Yet to bat'}</div>
            </div>
          </div>

          <div className="col-md-2 text-center">
            <span className="badge bg-dark border border-secondary text-white-50 px-3 py-1 rounded-pill fw-bold">VS</span>
          </div>

          <div className="col-md-5">
            <div className="d-flex align-items-center justify-content-between p-3 rounded-4" style={{ background: 'rgba(15, 23, 42, 0.75)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div>
                <span className="h5 fw-bold text-white mb-0">{match.team_b}</span>
                <span className="badge bg-dark text-white-50 ms-1 font-monospace small">{match.team_b_short}</span>
              </div>
              <div className="h4 fw-bold font-monospace text-white-50 mb-0">{match.score_team_b || 'Yet to bat'}</div>
            </div>
          </div>
        </div>

        {/* 2D Cricket Pitch + Live Scorecard */}
        <div className="row g-3 mt-2 pt-3 border-top border-white border-opacity-10">
          <div className="col-md-6">
            <div className="pitch-visual-box p-3 rounded-4" style={{ background: 'rgba(6, 78, 59, 0.35)', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
              <div className="d-flex justify-content-between align-items-center mb-2 small">
                <span className={`badge ${inPlay ? 'bg-danger' : 'bg-success'} rounded-pill`}>
                  {inPlay ? 'BALL IN PLAY' : `BETTING OPEN: ${ballCd}s`}
                </span>
                {meta.last_event ? (
                  <span className="badge bg-warning text-dark font-monospace">LAST: {meta.last_event}</span>
                ) : null}
              </div>
              <div className="position-relative rounded-3 overflow-hidden d-flex align-items-center justify-content-between px-3 py-2" style={{ height: '42px', background: '#065f46' }}>
                <span className="badge bg-dark text-white-50 small">BOWLER</span>
                <div
                  className="live-ball-dot rounded-circle bg-white"
                  style={{
                    width: '12px',
                    height: '12px',
                    transition: 'transform 0.5s ease',
                    transform: inPlay ? 'translateX(45px)' : 'translateX(-45px)',
                    boxShadow: '0 0 8px #fde047',
                  }}
                ></div>
                <span className="badge bg-dark text-white-50 small">STRIKER</span>
              </div>
              <div className="small text-white-50 mt-2 text-truncate">{commentary}</div>
            </div>
          </div>

          <div className="col-md-6">
            <div className="p-3 rounded-4 h-100 d-flex flex-column justify-content-between" style={{ background: 'rgba(15, 23, 42, 0.65)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div className="small">
                <div className="d-flex justify-content-between mb-1">
                  <span className="text-white-50">Striker:</span>
                  <span className="text-warning fw-bold font-monospace">{striker}</span>
                </div>
                <div className="d-flex justify-content-between mb-1">
                  <span className="text-white-50">Non-Striker:</span>
                  <span className="text-white font-monospace">{nonStriker}</span>
                </div>
                <div className="d-flex justify-content-between mb-2">
                  <span className="text-white-50">Bowler:</span>
                  <span className="text-info fw-bold font-monospace">{bowler}</span>
                </div>
              </div>
              <div className="d-flex justify-content-between pt-2 border-top border-white border-opacity-10 small font-monospace">
                <span>CRR: <strong className="text-success">{meta.crr || '—'}</strong></span>
                <span>RRR: <strong className="text-warning">{meta.rrr || '—'}</strong></span>
                <span>TARGET: <strong className="text-info">{meta.target || '—'}</strong></span>
              </div>
            </div>
          </div>
        </div>

        {match.recent_balls?.length > 0 && (
          <div className="d-flex align-items-center gap-2 mt-3 pt-3 border-top border-white border-opacity-10">
            <span className="text-white-50 small fw-bold font-monospace">RECENT BALLS:</span>
            <div className="d-inline-flex align-items-center gap-1">
              {match.recent_balls.map((b, i) => (
                <span
                  key={i}
                  className={`ball-badge ${b === '0' ? 'ball-dot' : b === '4' ? 'ball-four' : b === '6' ? 'ball-six' : b === 'W' ? 'ball-wicket' : 'ball-run'}`}
                >
                  {b}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Market Filter Tabs */}
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
        <div className="d-flex align-items-center gap-2 flex-wrap">
          {[
            { id: 'all', label: `All Markets (${(match.markets || []).length})` },
            { id: 'match_winner', label: 'Match Winner' },
            { id: 'next_ball', label: 'Next Ball' },
            { id: 'over_runs', label: 'Over Session Runs' },
            { id: 'specials', label: 'Specials & Fancy' },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              className={`market-nav-pill ${marketFilter === f.id ? 'active' : ''}`}
              onClick={() => setMarketFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="small text-white-50 font-monospace">
          Back = <span style={{ color: '#72bbef', fontWeight: 'bold' }}>LAGAI</span> | Lay ={' '}
          <span style={{ color: '#faa9ba', fontWeight: 'bold' }}>KHAI</span>
        </div>
      </div>

      {msg ? (
        <div className={`alert ${msg.type === 'success' ? 'alert-success' : 'alert-danger'} rounded-4 py-2 px-3 small mb-3 d-flex justify-content-between align-items-center`}>
          <span>{msg.text}</span>
          <button type="button" className="btn-close btn-sm" onClick={() => setMsg(null)}></button>
        </div>
      ) : null}

      <div className="row g-4">
        <div className="col-lg-8">
          {markets.map((mk) => (
            <div key={mk.id} className="market-box">
              {mk.status === 'suspended' ? (
                <div className="market-suspended-overlay">SUSPENDED / BALL IN PLAY</div>
              ) : null}
              <div className="market-header">
                <span className="fw-bold text-white">{mk.market_name}</span>
                <span className="badge bg-dark text-white-50 font-monospace">{mk.status}</span>
              </div>
              <div className="p-2">
                {mk.runners.map((r) => (
                  <div key={r.id} className="runner-row px-2 py-2">
                    <div className="runner-name-col">
                      <div className="fw-bold text-white small">{r.runner_name}</div>
                      <div className="text-white-50 font-monospace" style={{ fontSize: '0.7rem' }}>
                        Vol: ₹{Number((r.back_volume || 0) + (r.lay_volume || 0)).toFixed(0)}
                      </div>
                    </div>
                    <div className="d-flex gap-2">
                      <button
                        type="button"
                        disabled={mk.status !== 'active'}
                        onClick={() => setSlip({ market: mk, runner: r, betType: 'back', odds: r.back_odds })}
                        className={`odds-btn btn-back ${flashMap[`${r.id}_back`] || ''}`}
                      >
                        <span className="odds-val">{r.back_odds}</span>
                        <span className="odds-vol">BACK</span>
                      </button>
                      <button
                        type="button"
                        disabled={mk.status !== 'active'}
                        onClick={() => setSlip({ market: mk, runner: r, betType: 'lay', odds: r.lay_odds })}
                        className={`odds-btn btn-lay ${flashMap[`${r.id}_lay`] || ''}`}
                      >
                        <span className="odds-val">{r.lay_odds}</span>
                        <span className="odds-vol">LAY</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Sticky Bet Slip */}
        <div className="col-lg-4">
          <div className={`sticky-bet-slip p-3 ${slip ? 'open' : ''}`}>{slipPanelContent}</div>
        </div>
      </div>

      {slip ? <div className="mobile-drawer-backdrop show d-lg-none" onClick={() => setSlip(null)}></div> : null}
    </div>
  );
}
