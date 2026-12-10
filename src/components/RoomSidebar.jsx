import { useState } from 'react';
import { getRoundPoolAmount, getRoundUsersCount } from '../utils/roundPlayers';

export default function RoomSidebar({
  roomBets = [],
  roundId = '',
  roundPlayersCount = null,
  roundTotalPool = null,
  gameState,
  isAuthenticated,
  myBetsData,
  onLoadMyBets,
}) {
  const [activeTab, setActiveTab] = useState('all');
  const [loadingMy, setLoadingMy] = useState(false);

  const loadMyHistory = async () => {
    if (!isAuthenticated || !onLoadMyBets) return;
    setLoadingMy(true);
    try {
      await onLoadMyBets();
    } finally {
      setLoadingMy(false);
    }
  };

  const switchTab = (tab) => {
    setActiveTab(tab);
    if (tab === 'my' && isAuthenticated) {
      loadMyHistory();
    }
  };

  const stats = myBetsData?.stats || { total_wagered: 0, total_won: 0, net_profit: 0 };
  const myBets = myBetsData?.bets || [];
  const rawPool = roomBets.reduce((sum, b) => sum + Number(b.amount || 0), 0);
  const displayUsersCount = getRoundUsersCount('aviator', roundId, roundPlayersCount);
  const displayPool = getRoundPoolAmount('aviator', roundId, displayUsersCount, roundTotalPool || rawPool);

  return (
    <div className="sidebar-panel-card p-3 h-100 d-flex flex-column">
      <div className="room-tabs-bar mb-3" role="tablist" aria-label="Live bets sidebar tabs">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'all'}
          className={`room-tab-btn ${activeTab === 'all' ? 'active' : ''}`}
          onClick={() => switchTab('all')}
        >
          <i className="fa-solid fa-users me-1"></i> All Bets ({displayUsersCount.toLocaleString('en-IN')})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'my'}
          className={`room-tab-btn ${activeTab === 'my' ? 'active' : ''}`}
          onClick={() => switchTab('my')}
        >
          <i className="fa-solid fa-user me-1"></i> My Bets
        </button>
      </div>

      {activeTab === 'all' ? (
        <div className="flex-grow-1 d-flex flex-column min-h-0">
          <div className="d-flex justify-content-between align-items-center gap-2 mb-2 px-1">
            <span className="text-secondary small fw-bold text-uppercase" style={{ fontSize: '0.72rem' }}>
              Active Players
            </span>
            <div className="d-flex align-items-center gap-1">
              <span className="badge bg-dark border border-secondary text-warning rounded-pill font-monospace" style={{ fontSize: '0.68rem' }}>
                ₹{displayPool.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </span>
              <span className="badge bg-success bg-opacity-25 text-success border border-success border-opacity-50 rounded-pill font-monospace" style={{ fontSize: '0.68rem' }}>
                {displayUsersCount.toLocaleString('en-IN')} Users
              </span>
            </div>
          </div>

          <div className="room-scroll-body">
            <table className="table table-dark-custom table-hover">
              <thead>
                <tr>
                  <th style={{ width: '36%' }}>User</th>
                  <th style={{ width: '26%' }}>Bet</th>
                  <th className="text-end" style={{ width: '38%' }}>Cash Out</th>
                </tr>
              </thead>
              <tbody>
                {roomBets.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="text-center text-secondary py-4 small">
                      Waiting for players to place bets...
                    </td>
                  </tr>
                ) : (
                  roomBets.map((b) => {
                    const isCashed = b.status === 'cashed_out';
                    const isLost = b.status === 'lost' || (gameState === 'crashed' && b.status === 'pending');
                    const isWaiting = b.status === 'waiting' || gameState === 'betting';

                    return (
                      <tr key={b.id} className={isCashed ? 'room-cashed-row' : ''}>
                        <td className="text-white fw-semibold room-player-cell" title={b.player}>
                          {b.player}
                        </td>
                        <td className="text-warning fw-bold font-monospace text-nowrap">
                          ₹{Number(b.amount || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                        </td>
                        <td className="text-end text-nowrap">
                          {isCashed ? (
                            <span className="badge bg-success bg-opacity-25 text-success border border-success border-opacity-50 font-monospace" style={{ fontSize: '0.68rem' }}>
                              {Number(b.multiplier || 1).toFixed(2)}x • +₹{Number(b.win_amount || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                            </span>
                          ) : isLost ? (
                            <span className="badge bg-danger bg-opacity-25 text-danger border border-danger border-opacity-50" style={{ fontSize: '0.68rem' }}>
                              Lost
                            </span>
                          ) : isWaiting ? (
                            <span className="badge bg-secondary bg-opacity-50 text-light" style={{ fontSize: '0.68rem' }}>
                              Waiting
                            </span>
                          ) : (
                            <span className="badge bg-info bg-opacity-25 text-info border border-info border-opacity-50" style={{ fontSize: '0.68rem' }}>
                              In Flight
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="flex-grow-1 d-flex flex-column min-h-0">
          <div className="room-stats-card mb-3">
            <div className="row g-1 text-center align-items-center">
              <div className="col-4">
                <div className="text-secondary" style={{ fontSize: '0.65rem' }}>WAGERED</div>
                <div className="text-white fw-bold font-monospace" style={{ fontSize: '0.78rem' }}>
                  ₹{Number(stats.total_wagered || 0).toFixed(2)}
                </div>
              </div>
              <div className="col-4">
                <div className="text-secondary" style={{ fontSize: '0.65rem' }}>WON</div>
                <div className="text-success fw-bold font-monospace" style={{ fontSize: '0.78rem' }}>
                  ₹{Number(stats.total_won || 0).toFixed(2)}
                </div>
              </div>
              <div className="col-4">
                <div className="text-secondary d-flex align-items-center justify-content-center gap-1" style={{ fontSize: '0.65rem' }}>
                  <span>NET P/L</span>
                  {isAuthenticated && (
                    <button
                      type="button"
                      onClick={loadMyHistory}
                      disabled={loadingMy}
                      title="Refresh My Bets"
                      className="btn btn-link p-0 text-info"
                      style={{ fontSize: '0.68rem', lineHeight: 1 }}
                    >
                      <i className={`fa-solid fa-rotate-right ${loadingMy ? 'fa-spin' : ''}`}></i>
                    </button>
                  )}
                </div>
                <div
                  className={`fw-bold font-monospace ${Number(stats.net_profit) >= 0 ? 'text-success' : 'text-danger'}`}
                  style={{ fontSize: '0.78rem' }}
                >
                  {Number(stats.net_profit) >= 0 ? '+₹' : '-₹'}
                  {Math.abs(Number(stats.net_profit || 0)).toFixed(2)}
                </div>
              </div>
            </div>
          </div>

          {!isAuthenticated ? (
            <div className="text-center text-secondary py-4 small">
              Please login to view your Aviator bets history.
            </div>
          ) : (
            <div className="room-scroll-body" style={{ maxHeight: '420px' }}>
              <table className="table table-dark-custom table-hover">
                <thead>
                  <tr>
                    <th style={{ width: '24%' }}>Round</th>
                    <th style={{ width: '25%' }}>Bet</th>
                    <th style={{ width: '24%' }}>Mult</th>
                    <th className="text-end" style={{ width: '27%' }}>Win</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingMy && myBets.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="text-center text-secondary py-4 small">
                        <i className="fa-solid fa-spinner fa-spin me-1"></i> Loading your bets...
                      </td>
                    </tr>
                  ) : myBets.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="text-center text-secondary py-4 small">
                        No Aviator bets placed yet.
                      </td>
                    </tr>
                  ) : (
                    myBets.map((b) => (
                      <tr key={b.id} className={b.status === 'cashed_out' ? 'room-cashed-row' : ''}>
                        <td className="font-monospace text-secondary small text-nowrap">
                          {b.round_id ? b.round_id.slice(-6) : '--'}
                        </td>
                        <td className="font-monospace text-warning small text-nowrap">
                          ₹{Number(b.amount).toFixed(2)}
                        </td>
                        <td className="text-nowrap">
                          {b.status === 'cashed_out' ? (
                            <span className="badge bg-success bg-opacity-25 text-success font-monospace" style={{ fontSize: '0.68rem' }}>
                              {Number(b.cashout_multiplier || 1).toFixed(2)}x
                            </span>
                          ) : b.status === 'cancelled' ? (
                            <span className="badge bg-secondary" style={{ fontSize: '0.65rem' }}>CANCEL</span>
                          ) : b.status === 'pending' ? (
                            <span className="badge bg-warning bg-opacity-25 text-warning" style={{ fontSize: '0.65rem' }}>LIVE</span>
                          ) : (
                            <span className="badge bg-danger bg-opacity-25 text-danger" style={{ fontSize: '0.65rem' }}>LOST</span>
                          )}
                        </td>
                        <td className="text-end font-monospace small text-nowrap">
                          {b.status === 'cashed_out' ? (
                            <span className="text-success fw-bold">+₹{Number(b.win_amount).toFixed(2)}</span>
                          ) : b.status === 'cancelled' ? (
                            <span className="text-secondary">Refund</span>
                          ) : (
                            <span className="text-secondary">₹0.00</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
