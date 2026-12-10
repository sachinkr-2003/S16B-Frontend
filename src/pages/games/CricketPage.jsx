import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { GameMaintenanceBanner, RoundPlayersBadge, useGameActive } from '../../components/GameGuard';
import { useAuth } from '../../context/AuthContext';
import { CRICKET_CSS } from '../../styles/cricketCss';
import { apiFetch } from '../../utils/api';

export default function CricketPage() {
  const { user, balance, setBalance } = useAuth();
  const [filter, setFilter] = useState('all');
  const [matches, setMatches] = useState([]);
  const [allCounts, setAllCounts] = useState({ all: 0, live: 0, upcoming: 0, completed: 0 });
  const [myBets, setMyBets] = useState([]);
  const [quickSlip, setQuickSlip] = useState(null);
  const [quickStake, setQuickStake] = useState(500);
  const [msg, setMsg] = useState(null);
  const [placing, setPlacing] = useState(false);
  const [inactiveMsg, setInactiveMsg] = useState('');

  const gameAllowed = useGameActive('cricket', Boolean(inactiveMsg));

  const loadMatches = useCallback(async () => {
    const { ok, status: code, data } = await apiFetch(`/api/sports/cricket/matches?filter=${filter}`);
    if (code === 403 && data?.game_inactive) {
      setInactiveMsg(data.message || 'Cricket Exchange is currently paused.');
      return;
    }
    if (ok && data.success) {
      setInactiveMsg('');
      const list = data.matches || [];
      setMatches(list);
      if (filter === 'all') {
        setAllCounts({
          all: list.length,
          live: list.filter((m) => m.status === 'live' || m.is_live).length,
          upcoming: list.filter((m) => m.status === 'upcoming').length,
          completed: list.filter((m) => m.status === 'completed').length,
        });
      }
      if (user && typeof data.balance === 'number') setBalance(data.balance);
    }
  }, [filter, setBalance, user]);

  const loadMyBets = useCallback(async () => {
    if (!user) return;
    const { ok, data } = await apiFetch('/api/sports/cricket/my-bets');
    if (ok && data.success) setMyBets(data.bets || []);
  }, [user]);

  useEffect(() => {
    loadMatches();
    loadMyBets();
    const poll = setInterval(() => {
      loadMatches();
      loadMyBets();
    }, 4000);
    return () => clearInterval(poll);
  }, [loadMatches, loadMyBets]);

  const placeQuickBet = async () => {
    if (!user) {
      setMsg({ type: 'error', text: 'Please login first.' });
      setQuickSlip(null);
      return;
    }
    if (!quickSlip) return;
    const stake = Number(quickStake);
    if (!Number.isFinite(stake) || stake < 10 || stake > 100000) {
      setMsg({ type: 'error', text: 'Stake must be between ₹10 and ₹1,00,000.' });
      return;
    }
    setPlacing(true);
    try {
      const { ok, data } = await apiFetch('/api/sports/cricket/place-bet', {
        method: 'POST',
        body: JSON.stringify({
          runner_id: quickSlip.runner.id,
          stake,
          bet_type: quickSlip.betType,
        }),
      });
      setMsg({ type: ok && data.success ? 'success' : 'error', text: data.message });
      if (ok && data.success) {
        setBalance(data.new_balance);
        setQuickSlip(null);
        loadMyBets();
      }
    } finally {
      setPlacing(false);
    }
  };

  if (!gameAllowed) {
    return <GameMaintenanceBanner gameName="Cricket Live Exchange" message={inactiveMsg} />;
  }

  return (
    <div className="cricket-hub-wrapper py-3">
      <style>{CRICKET_CSS}</style>

      {/* Top Hero Header */}
      <div className="cricket-hero-banner mb-4">
        <div className="row align-items-center position-relative" style={{ zIndex: 2 }}>
          <div className="col-lg-8">
            <div className="d-flex align-items-center gap-2 flex-wrap mb-2">
              <span className="badge bg-success bg-opacity-25 text-success border border-success border-opacity-50 px-3 py-1 rounded-pill fw-bold">
                <i className="fa-solid fa-satellite-dish me-1"></i> LIVE CRICAPI EXCHANGE
              </span>
              <span className="badge bg-dark text-white-50 px-2 py-1 rounded-pill small font-monospace">
                <span className="radar-pulse-dot me-1"></span> IN-PLAY FEED
              </span>
              <RoundPlayersBadge gameKey="cricket" roundId={matches[0]?.id || 'live'} />
            </div>
            <h1 className="h2 fw-black text-white mb-2 tracking-tight">Cricket Live Sports Arena</h1>
            <p className="text-white-50 mb-0 small">
              Real-time ball-by-ball updates, live scoreboard, and instant Back &amp; Lay market odds with automated wallet settlement.
            </p>
          </div>
          <div className="col-lg-4 text-lg-end mt-3 mt-lg-0">
            {user ? (
              <div className="d-inline-flex flex-column align-items-lg-end p-3 rounded-4" style={{ background: 'rgba(15, 23, 42, 0.8)', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
                <span className="text-white-50 small mb-1">Available Sports Wallet</span>
                <div className="h4 text-success fw-bold font-monospace mb-0">₹{Number(balance || 0).toFixed(2)}</div>
              </div>
            ) : (
              <Link to="/login" className="btn btn-warning rounded-pill px-4 py-2 fw-bold shadow-sm">
                <i className="fa-solid fa-right-to-bracket me-1"></i> Login to Bet
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Category Tabs Filter */}
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-4">
        <ul className="nav nav-pills nav-pills-sports">
          {[
            { key: 'all', icon: 'fa-border-all text-info', label: 'All Matches', count: allCounts.all },
            { key: 'live', icon: 'fa-circle-play text-danger', label: 'In-Play Live', count: allCounts.live },
            { key: 'upcoming', icon: 'fa-calendar-days text-info', label: 'Upcoming Matches', count: allCounts.upcoming },
            { key: 'completed', icon: 'fa-square-poll-vertical text-warning', label: 'Results & History', count: allCounts.completed },
            { key: 'mybets', icon: 'fa-receipt text-success', label: 'My Cricket Bets', count: myBets.length },
          ].map((t) => (
            <li key={t.key} className="nav-item">
              <button type="button" className={`nav-link ${filter === t.key ? 'active' : ''}`} onClick={() => setFilter(t.key)}>
                <i className={`fa-solid ${t.icon} me-1`}></i> {t.label}{' '}
                <span className="badge bg-dark bg-opacity-75 ms-1">{t.count}</span>
              </button>
            </li>
          ))}
        </ul>

        <div className="d-flex align-items-center gap-2 text-white-50 small">
          <span className="radar-pulse-dot"></span>
          <span>
            Live Ticker: <span className="text-white fw-bold font-monospace">Active</span>
          </span>
        </div>
      </div>

      {msg ? (
        <div className={`alert ${msg.type === 'success' ? 'alert-success' : 'alert-danger'} rounded-4 py-2 px-3 small mb-3 d-flex justify-content-between align-items-center`}>
          <span>{msg.text}</span>
          <button type="button" className="btn-close btn-sm" onClick={() => setMsg(null)}></button>
        </div>
      ) : null}

      {filter === 'mybets' ? (
        <div className="card bg-dark border border-secondary rounded-4 p-3">
          <div className="table-responsive">
            <table className="table table-dark table-hover align-middle mb-0 small">
              <thead>
                <tr className="text-white-50">
                  <th>Bet ID</th>
                  <th>Match</th>
                  <th>Market</th>
                  <th>Runner</th>
                  <th>Type / Odds</th>
                  <th>Stake</th>
                  <th>Potential Win</th>
                  <th className="text-end">Status</th>
                </tr>
              </thead>
              <tbody>
                {myBets.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-4 text-white-50">No cricket bets placed yet.</td>
                  </tr>
                ) : (
                  myBets.map((b) => (
                    <tr key={b.id}>
                      <td className="font-monospace text-info">{b.bet_id || `#${String(b.id).slice(-6)}`}</td>
                      <td className="fw-bold text-white">{b.match_title}</td>
                      <td>{b.market_name}</td>
                      <td className="fw-semibold">{b.runner_name}</td>
                      <td className="font-monospace text-uppercase">{b.bet_type} @ {b.odds}</td>
                      <td className="font-monospace text-warning">₹{Number(b.stake || 0).toFixed(2)}</td>
                      <td className="font-monospace text-info">₹{Number(b.potential_payout || 0).toFixed(2)}</td>
                      <td className="text-end fw-bold text-uppercase">
                        {b.status === 'won' ? (
                          <span className="badge bg-success">WON (+₹{Number(b.win_amount || 0).toFixed(2)})</span>
                        ) : (
                          <span className={`badge ${b.status === 'lost' ? 'bg-danger' : 'bg-warning text-dark'}`}>{b.status}</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="row g-3">
          {matches.map((m) => {
            const matchWinner = (m.markets || []).find((mk) => mk.market_type === 'match_winner') || m.markets?.[0];
            return (
              <div key={m.id} className="col-12">
                <div className={`match-card ${m.is_live ? 'is-live' : ''}`}>
                  <div className="d-flex flex-wrap align-items-center justify-content-between pb-2 mb-3 border-bottom border-white border-opacity-10 gap-2">
                    <div className="d-flex align-items-center gap-2">
                      <span className={`badge ${m.is_live ? 'bg-danger' : m.status === 'completed' ? 'bg-success' : 'bg-secondary'} text-white rounded-pill px-2 py-1 fw-bold`} style={{ fontSize: '0.72rem' }}>
                        {m.status?.toUpperCase()}
                      </span>
                      <span className="badge bg-dark border border-secondary text-uppercase">{m.match_type || 'T20'}</span>
                      <span className="text-white-50 small fw-bold text-uppercase">{m.series_name || 'International T20'}</span>
                    </div>
                    <div className="text-white-50 small">
                      <i className="fa-solid fa-location-dot me-1 text-danger"></i> {m.venue || 'Stadium'}
                    </div>
                  </div>

                  <div className="row align-items-center g-3">
                    <div className="col-lg-5">
                      <h5 className="fw-bold text-white mb-2">{m.title}</h5>
                      <div className="d-flex justify-content-between font-monospace small mb-1">
                        <span className="text-white fw-bold">{m.team_a} ({m.team_a_short})</span>
                        <span className="text-success fw-bold">{m.score_team_a || 'Yet to bat'}</span>
                      </div>
                      <div className="d-flex justify-content-between font-monospace small mb-2">
                        <span className="text-white fw-bold">{m.team_b} ({m.team_b_short})</span>
                        <span className="text-warning fw-bold">{m.score_team_b || 'Yet to bat'}</span>
                      </div>
                      <div className="text-white-50 small">{m.current_summary}</div>
                      {m.winner_team ? (
                        <div className="badge bg-success bg-opacity-25 text-success border border-success mt-2">
                          <i className="fa-solid fa-crown text-warning me-1"></i> Winner: {m.winner_team}
                        </div>
                      ) : null}
                      {m.recent_balls?.length > 0 ? (
                        <div className="d-flex gap-1 mt-2">
                          {m.recent_balls.map((b, i) => (
                            <span
                              key={i}
                              className={`ball-badge ${b === '0' ? 'ball-dot' : b === '4' ? 'ball-four' : b === '6' ? 'ball-six' : b === 'W' ? 'ball-wicket' : 'ball-run'}`}
                            >
                              {b}
                            </span>
                          ))}
                        </div>
                      ) : null}
                    </div>

                    <div className="col-lg-5">
                      {matchWinner && (
                        <div className="row g-2">
                          {(matchWinner.runners || []).slice(0, 2).map((r) => (
                            <div key={r.id} className="col-6">
                              <div className="p-2 rounded-3 bg-dark border border-secondary border-opacity-25">
                                <div className="small fw-bold text-white text-truncate mb-1">{r.runner_name}</div>
                                <div className="d-flex gap-1 justify-content-between">
                                  <button
                                    type="button"
                                    className="odds-btn btn-back flex-fill"
                                    disabled={matchWinner.status !== 'active'}
                                    onClick={() => setQuickSlip({ match: m, market: matchWinner, runner: r, betType: 'back', odds: r.back_odds })}
                                  >
                                    <span className="odds-val">{r.back_odds}</span>
                                    <span className="odds-vol">BACK</span>
                                  </button>
                                  <button
                                    type="button"
                                    className="odds-btn btn-lay flex-fill"
                                    disabled={matchWinner.status !== 'active'}
                                    onClick={() => setQuickSlip({ match: m, market: matchWinner, runner: r, betType: 'lay', odds: r.lay_odds })}
                                  >
                                    <span className="odds-val">{r.lay_odds}</span>
                                    <span className="odds-vol">LAY</span>
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="col-lg-2 text-lg-end">
                      <Link to={`/sports/cricket/match/${m.id}`} className="btn btn-primary w-100 rounded-pill fw-bold btn-sm">
                        Enter Arena <i className="fa-solid fa-arrow-right ms-1"></i>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* #betSlipModal Quick Bet */}
      {quickSlip && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.72)' }} onClick={() => setQuickSlip(null)}>
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content bg-dark text-white border-secondary rounded-4 p-3">
              <div className="modal-header border-secondary">
                <h5 className="modal-title fw-bold">Quick Exchange Slip • {quickSlip.match.title}</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setQuickSlip(null)}></button>
              </div>
              <div className="modal-body">
                <div className="p-2 rounded-3 mb-3 bg-secondary bg-opacity-25">
                  <div className="small text-white-50">{quickSlip.market.market_name}</div>
                  <div className="fw-bold">{quickSlip.runner.runner_name} ({quickSlip.betType.toUpperCase()} @ {quickSlip.odds})</div>
                </div>
                <label className="small fw-bold mb-1">Stake (₹10 – ₹1,00,000)</label>
                <input
                  type="number"
                  className="form-control bg-dark text-white border-secondary font-monospace mb-2"
                  value={quickStake}
                  min={10}
                  max={100000}
                  onChange={(e) => setQuickStake(Number(e.target.value) || 0)}
                />
                <div className="d-flex gap-1 flex-wrap mb-3">
                  {[100, 500, 1000, 5000].map((v) => (
                    <button key={v} type="button" className="btn btn-sm btn-outline-light" onClick={() => setQuickStake((s) => Number(s || 0) + v)}>
                      +₹{v}
                    </button>
                  ))}
                </div>
                <div className="d-flex justify-content-between small">
                  <span className="text-white-50">Estimated Profit:</span>
                  <span className="text-success fw-bold font-monospace">
                    +₹{(Number(quickStake || 0) * (Number(quickSlip.odds) - 1)).toFixed(2)}
                  </span>
                </div>
              </div>
              <div className="modal-footer border-secondary">
                <button type="button" className="btn btn-outline-secondary rounded-pill px-4" onClick={() => setQuickSlip(null)}>
                  Cancel
                </button>
                <button type="button" disabled={placing} className="btn btn-success rounded-pill px-4 fw-bold" onClick={placeQuickBet}>
                  {placing ? 'Placing...' : 'Place Bet'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
