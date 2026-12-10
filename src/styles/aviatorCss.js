export const AVIATOR_CSS = `:root {
    --av-bg: #090c15;
    --av-card-bg: #111625;
    --av-card-border: #1e293b;
    --av-red: #e11d48;
    --av-red-glow: rgba(225, 29, 72, 0.45);
    --av-orange: #f97316;
    --av-orange-glow: rgba(249, 115, 22, 0.5);
    --av-green: #10b981;
    --av-green-glow: rgba(16, 185, 129, 0.45);
    --av-blue: #3b82f6;
    --av-purple: #a855f7;
    --av-gold: #eab308;
}

body {
    background-color: var(--av-bg);
    color: #f1f5f9;
    font-family: 'Plus Jakarta Sans', sans-serif;
}

.aviator-wrapper {
    max-width: 1200px;
    margin: 0 auto;
    padding-bottom: 50px;
}

/* Top Bar Header */
.aviator-nav-bar {
    background: linear-gradient(135deg, #0e1424 0%, #151d33 100%);
    border: 1px solid var(--av-card-border);
    border-radius: 16px;
    padding: 12px 20px;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
}

.logo-badge {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    font-weight: 800;
    font-size: 1.25rem;
    letter-spacing: 0.5px;
}

.plane-icon-glow {
    color: var(--av-red);
    filter: drop-shadow(0 0 10px var(--av-red-glow));
    animation: planeFloat 2.5s ease-in-out infinite;
}

@keyframes planeFloat {
    0%, 100% { transform: translateY(0px) rotate(0deg); }
    50% { transform: translateY(-4px) rotate(3deg); }
}

/* Multipliers Strip */
.history-strip-container {
    background: #0d1220;
    border: 1px solid rgba(255, 255, 255, 0.06);
    border-radius: 12px;
    padding: 8px 12px;
    display: flex;
    align-items: center;
    gap: 8px;
    overflow-x: auto;
    scrollbar-width: thin;
    scrollbar-color: #334155 transparent;
}

.history-strip-container::-webkit-scrollbar {
    height: 4px;
}
.history-strip-container::-webkit-scrollbar-thumb {
    background: #334155;
    border-radius: 4px;
}

.mult-pill {
    font-family: 'JetBrains Mono', monospace;
    font-weight: 700;
    font-size: 0.8rem;
    padding: 3px 10px;
    border-radius: 20px;
    white-space: nowrap;
    cursor: pointer;
    transition: transform 0.2s, box-shadow 0.2s;
}
.mult-pill:hover {
    transform: translateY(-2px);
}
.mult-pill.pill-low {
    background: rgba(59, 130, 246, 0.15);
    color: #60a5fa;
    border: 1px solid rgba(59, 130, 246, 0.35);
}
.mult-pill.pill-mid {
    background: rgba(168, 85, 247, 0.15);
    color: #c084fc;
    border: 1px solid rgba(168, 85, 247, 0.35);
}
.mult-pill.pill-high {
    background: rgba(234, 179, 8, 0.18);
    color: #fde047;
    border: 1px solid rgba(234, 179, 8, 0.45);
    box-shadow: 0 0 10px rgba(234, 179, 8, 0.2);
}

/* Main Flight Arena Canvas Area */
.flight-stage-card {
    background: radial-gradient(circle at 60% 40%, #151f38 0%, #0a0e1c 70%, #050812 100%);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 22px;
    position: relative;
    overflow: hidden;
    box-shadow: 0 16px 50px rgba(0, 0, 0, 0.7), inset 0 0 60px rgba(0, 0, 0, 0.6);
    transition: border-color 0.3s;
}
.flight-stage-card::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0; bottom: 0;
    background: radial-gradient(circle at 50% 50%, rgba(225, 29, 72, 0.04), transparent 60%);
    pointer-events: none;
}
@keyframes stageShake {
    0% { transform: translate(0, 0); }
    15% { transform: translate(-5px, 3px); }
    30% { transform: translate(6px, -4px); }
    45% { transform: translate(-5px, -3px); }
    60% { transform: translate(4px, 3px); }
    75% { transform: translate(-3px, -1px); }
    100% { transform: translate(0, 0); }
}
.flight-stage-card.shake {
    animation: stageShake 0.45s ease-out;
}

#flightCanvas {
    display: block;
    width: 100%;
    height: 380px;
    background: transparent;
}

@media (max-width: 768px) {
    .aviator-wrapper {
        padding: 2px 4px 12px !important;
    }
    .aviator-nav-bar {
        padding: 4px 8px !important;
        margin-bottom: 4px !important;
        border-radius: 10px !important;
    }
    .logo-badge {
        font-size: 0.95rem !important;
        gap: 6px !important;
    }
    .history-strip-container {
        padding: 2px 6px !important;
        margin-bottom: 4px !important;
        border-radius: 8px !important;
    }
    .mult-pill {
        padding: 2px 6px !important;
        font-size: 0.7rem !important;
    }
    .flight-stage-card {
        border-radius: 12px !important;
        margin-bottom: 4px !important;
    }
    #flightCanvas {
        height: 215px !important;
    }
    .live-multiplier-text {
        font-size: 2.85rem !important;
    }
    .waiting-countdown-box {
        padding: 8px 16px !important;
        border-radius: 12px !important;
    }
    #countdownDigits {
        font-size: 2.1rem !important;
    }
    .flew-away-text {
        font-size: 1.7rem !important;
    }
    .bet-control-box {
        padding: 7px 6px !important;
        border-radius: 11px !important;
        margin-bottom: 0 !important;
        height: 100%;
    }
    .bet-panel-badge {
        font-size: 0.68rem !important;
    }
    .bet-control-box .form-check-label {
        font-size: 0.7rem !important;
    }
    .bet-control-box .mb-2 {
        margin-bottom: 4px !important;
    }
    .bet-control-box .mb-3 {
        margin-bottom: 5px !important;
    }
    .bet-input-field {
        font-size: 0.86rem !important;
        padding: 2px 4px !important;
        height: 27px !important;
    }
    .bet-control-box .input-group-sm .btn,
    .bet-control-box .input-group-sm .input-group-text {
        padding: 2px 6px !important;
        font-size: 0.7rem !important;
    }
    .bet-chip-btn {
        padding: 3px 2px !important;
        font-size: 0.68rem !important;
        border-radius: 7px !important;
    }
    .btn-action-bet {
        height: 46px !important;
        font-size: 0.88rem !important;
        border-radius: 10px !important;
        flex-direction: column !important;
        gap: 0 !important;
        line-height: 1.1 !important;
    }
    .sub-amt-label {
        font-size: 0.74rem !important;
        margin-top: 1px !important;
    }
    .mobile-bet2-toggle-wrap {
        display: block !important;
    }
}

/* Floating Win Celebration Banner */
.win-celebration-banner {
    position: absolute;
    top: 20px;
    left: 50%;
    transform: translateX(-50%);
    background: linear-gradient(135deg, rgba(16, 185, 129, 0.95) 0%, rgba(5, 150, 105, 0.95) 100%);
    border: 1.5px solid #34d399;
    box-shadow: 0 8px 32px rgba(16, 185, 129, 0.55), 0 0 20px rgba(52, 211, 153, 0.4);
    border-radius: 50px;
    padding: 10px 24px;
    color: #ffffff;
    z-index: 30;
    pointer-events: none;
    backdrop-filter: blur(12px);
    animation: bannerSlideIn 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
}
@keyframes bannerSlideIn {
    0% { transform: translateX(-50%) translateY(-25px) scale(0.8); opacity: 0; }
    100% { transform: translateX(-50%) translateY(0) scale(1); opacity: 1; }
}
.win-banner-icon {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.25);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.1rem;
    color: #fef08a;
}
.win-banner-sub {
    font-size: 0.65rem;
    font-weight: 800;
    letter-spacing: 0.8px;
    color: #d1fae5;
    text-transform: uppercase;
}
.win-banner-amount {
    font-family: 'JetBrains Mono', monospace;
    font-size: 1.25rem;
    font-weight: 800;
    color: #ffffff;
    line-height: 1.1;
}
.win-banner-mult-badge {
    background: rgba(0, 0, 0, 0.35);
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.85rem;
    font-weight: 800;
    padding: 4px 10px;
    border-radius: 20px;
    color: #fef08a;
}

/* Canvas Center Overlay */
.canvas-center-overlay {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    text-align: center;
    pointer-events: none;
    z-index: 10;
}

.live-multiplier-text {
    font-family: 'JetBrains Mono', monospace;
    font-size: 5.2rem;
    font-weight: 800;
    color: #ffffff;
    text-shadow: 0 0 35px rgba(56, 189, 248, 0.85), 0 0 70px rgba(56, 189, 248, 0.45);
    letter-spacing: -2px;
    line-height: 1;
    transition: text-shadow 0.25s ease, color 0.25s ease;
}
.live-multiplier-text.mult-tier-mid {
    color: #fdf4ff;
    text-shadow: 0 0 35px rgba(217, 70, 239, 0.85), 0 0 75px rgba(217, 70, 239, 0.45);
}
.live-multiplier-text.mult-tier-high {
    color: #fef08a;
    text-shadow: 0 0 40px rgba(245, 158, 11, 0.95), 0 0 80px rgba(245, 158, 11, 0.5);
}

@media (max-width: 768px) {
    .live-multiplier-text {
        font-size: 3.4rem;
    }
}

.flew-away-text {
    font-family: 'Plus Jakarta Sans', sans-serif;
    font-size: 2.3rem;
    font-weight: 900;
    color: #f43f5e;
    text-transform: uppercase;
    letter-spacing: 2.5px;
    text-shadow: 0 0 30px rgba(244, 63, 94, 0.9);
    animation: crashPulse 0.4s ease-in-out infinite alternate;
}

@keyframes crashPulse {
    from { transform: scale(1); filter: drop-shadow(0 0 10px rgba(244, 63, 94, 0.5)); }
    to { transform: scale(1.05); filter: drop-shadow(0 0 25px rgba(244, 63, 94, 0.9)); }
}

.waiting-countdown-box {
    background: rgba(15, 23, 42, 0.9);
    backdrop-filter: blur(12px);
    border: 1px solid rgba(255, 255, 255, 0.15);
    border-radius: 20px;
    padding: 18px 32px;
    box-shadow: 0 12px 35px rgba(0,0,0,0.6), 0 0 20px rgba(225, 29, 72, 0.15);
}

.progress-bar-takeoff {
    height: 7px;
    background: rgba(255, 255, 255, 0.12);
    border-radius: 10px;
    overflow: hidden;
    margin-top: 12px;
}
.progress-bar-fill {
    height: 100%;
    background: linear-gradient(90deg, #e11d48, #f97316);
    transition: width 0.1s linear;
    box-shadow: 0 0 12px var(--av-red);
}

/* Dual Bet Cards */
.bet-chip-double {
    background: linear-gradient(135deg, #1d4ed8 0%, #2563eb 100%);
    border-color: #60a5fa;
    color: #ffffff;
}

.bet-control-box {
    background: linear-gradient(145deg, #101627 0%, #0a0e1a 100%);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 20px;
    padding: 18px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.05);
    position: relative;
    transition: all 0.25s ease;
}
.bet-control-box:hover {
    border-color: rgba(255, 255, 255, 0.16);
}
.bet-control-box.slot-active {
    border-color: rgba(249, 115, 22, 0.6);
    box-shadow: 0 0 25px rgba(249, 115, 22, 0.2), inset 0 0 15px rgba(249, 115, 22, 0.05);
}

.bet-chip-btn {
    background: #182236;
    border: 1px solid #293854;
    color: #cbd5e1;
    font-size: 0.76rem;
    font-weight: 700;
    padding: 5px 8px;
    border-radius: 10px;
    transition: all 0.18s;
}
.bet-chip-btn:hover {
    background: #273654;
    color: #ffffff;
    border-color: #3b82f6;
    transform: translateY(-1px);
}
.bet-chip-btn.active {
    background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
    color: #0b0f1c;
    border-color: #fde047;
    box-shadow: 0 3px 10px rgba(245, 158, 11, 0.38);
}

.bet-input-field {
    background: #080b15;
    border: 1px solid #293854;
    color: #fde047;
    font-family: 'JetBrains Mono', monospace;
    font-weight: 800;
    font-size: 1.2rem;
    text-align: center;
    border-radius: 12px;
    padding: 8px 8px;
    transition: all 0.2s;
}
.bet-input-field:focus {
    border-color: var(--av-orange);
    outline: none;
    box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.25);
    background: #060912;
    color: #fff;
}

/* Giant Dynamic Action Buttons */
.btn-action-bet {
    width: 100%;
    height: 84px;
    border-radius: 16px;
    font-weight: 800;
    font-size: 1.25rem;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    transition: all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
    border: none;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    position: relative;
    overflow: hidden;
}
.btn-action-bet::before {
    content: '';
    position: absolute;
    top: 0; left: -100%; width: 100%; height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.25), transparent);
    transition: left 0.5s;
}
.btn-action-bet:hover::before {
    left: 100%;
}

/* Green Bet State */
.btn-action-bet.btn-state-bet {
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    color: #ffffff;
    box-shadow: 0 6px 22px var(--av-green-glow);
}
.btn-action-bet.btn-state-bet:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 10px 28px var(--av-green-glow);
    background: linear-gradient(135deg, #34d399 0%, #059669 100%);
}

/* Red Cancel State */
.btn-action-bet.btn-state-cancel {
    background: linear-gradient(135deg, #e11d48 0%, #be123c 100%);
    color: #ffffff;
    box-shadow: 0 6px 22px var(--av-red-glow);
}
.btn-action-bet.btn-state-cancel:hover:not(:disabled) {
    transform: translateY(-2px);
    background: linear-gradient(135deg, #f43f5e 0%, #be123c 100%);
}

/* Orange Glowing Cash Out State */
.btn-action-bet.btn-state-cashout {
    background: linear-gradient(135deg, #f97316 0%, #ea580c 100%);
    color: #ffffff;
    box-shadow: 0 8px 32px var(--av-orange-glow);
    animation: pulseCashout 1s infinite alternate;
}
@keyframes pulseCashout {
    from { transform: scale(1); box-shadow: 0 4px 20px var(--av-orange-glow); }
    to { transform: scale(1.02); box-shadow: 0 10px 38px rgba(249, 115, 22, 0.85); }
}

.btn-action-bet:disabled {
    opacity: 0.55;
    cursor: not-allowed;
}

.sub-amt-label {
    font-size: 0.95rem;
    font-family: 'JetBrains Mono', monospace;
    font-weight: 700;
    margin-top: 2px;
}

/* Side Live Bets Room Table */
.sidebar-panel-card {
    background: linear-gradient(180deg, #111728 0%, #0b0f1c 100%);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 18px;
    overflow: hidden;
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);
}

.room-tabs-bar {
    background: #080c17;
    border: 1px solid rgba(148, 163, 184, 0.22);
    border-radius: 999px;
    padding: 4px;
    display: flex;
    gap: 4px;
}

.room-tab-btn {
    flex: 1;
    border: none;
    background: transparent;
    color: #94a3b8;
    font-size: 0.8rem;
    font-weight: 700;
    padding: 7px 10px;
    border-radius: 999px;
    transition: all 0.2s ease;
    cursor: pointer;
    white-space: nowrap;
}

.room-tab-btn:hover {
    color: #f8fafc;
}

.room-tab-btn.active {
    background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
    color: #ffffff;
    box-shadow: 0 4px 12px rgba(37, 99, 235, 0.4);
}

.room-stats-card {
    background: #090e1a;
    border: 1px solid rgba(148, 163, 184, 0.18);
    border-radius: 12px;
    padding: 10px 8px;
}

.room-scroll-body {
    max-height: 480px;
    overflow-y: auto;
    overflow-x: hidden;
    border-radius: 10px;
}

@media (max-width: 991.98px) {
    .room-scroll-body {
        max-height: 360px;
    }
}

.table-dark-custom {
    --bs-table-bg: transparent;
    --bs-table-color: #cbd5e1;
    --bs-table-border-color: rgba(255, 255, 255, 0.06);
    --bs-table-hover-bg: rgba(56, 189, 248, 0.08);
    --bs-table-hover-color: #ffffff;
    font-size: 0.82rem;
    margin-bottom: 0;
    width: 100%;
    table-layout: fixed;
}
.table-dark-custom thead th {
    position: sticky;
    top: 0;
    z-index: 2;
    background: #101627;
    border-bottom: 1px solid rgba(148, 163, 184, 0.2);
    color: #94a3b8;
    font-weight: 700;
    padding: 9px 8px;
    text-transform: uppercase;
    font-size: 0.7rem;
    letter-spacing: 0.5px;
    white-space: nowrap;
}
.table-dark-custom td {
    padding: 7px 8px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
    vertical-align: middle;
}
.room-player-cell {
    max-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
.room-cashed-row td {
    background: rgba(16, 185, 129, 0.06) !important;
}

/* Modal Styling */
.modal-content-dark {
    background: #0f172a;
    border: 1px solid #334155;
    color: #f8fafc;
    border-radius: 20px;
}

/* Toast Notification */
.av-toast {
    position: fixed;
    bottom: 25px;
    right: 25px;
    z-index: 9999;
    min-width: 280px;
    padding: 14px 20px;
    border-radius: 12px;
    font-weight: 700;
    box-shadow: 0 10px 30px rgba(0,0,0,0.5);
    display: none;
    align-items: center;
    gap: 12px;
    animation: slideUp 0.3s ease;
}
@keyframes slideUp {
    from { transform: translateY(20px); opacity: 0; }
    to { transform: translateY(0); opacity: 1; }
}`;
