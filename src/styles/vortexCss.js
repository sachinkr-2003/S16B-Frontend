export const VORTEX_CSS = `:root {
    --vtx-bg: #070913;
    --vtx-card: #0d1124;
    --vtx-border: #1b2342;
    --vtx-purple: #a855f7;
    --vtx-purple-glow: rgba(168, 85, 247, 0.55);
    --vtx-blue: #0284c7;
    --vtx-blue-glow: rgba(56, 189, 248, 0.55);
    --vtx-green: #22c55e;
    --vtx-green-glow: rgba(34, 197, 94, 0.55);
    --vtx-red: #ef4444;
    --vtx-red-glow: rgba(239, 68, 68, 0.55);
    --vtx-gold: #f59e0b;
}

body {
    background-color: var(--vtx-bg);
    color: #f1f5f9;
    font-family: 'Plus Jakarta Sans', sans-serif;
    user-select: none;
    -webkit-user-select: none;
}

.vortex-wrapper {
    max-width: 500px;
    margin: 0 auto;
    padding: 6px 12px 60px;
}

/* Cabinet Shell */
.vortex-cabinet {
    background: radial-gradient(circle at 50% 20%, #151b36 0%, #0a0d1c 70%, #060813 100%);
    border: 1px solid var(--vtx-border);
    border-radius: 28px;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.1);
    padding: 10px 14px;
    position: relative;
    overflow: hidden;
}

/* Background Swirl Pattern */
.vortex-cabinet::before {
    content: '';
    position: absolute;
    top: -50px;
    left: -50px;
    right: -50px;
    bottom: -50px;
    background: radial-gradient(circle, rgba(168, 85, 247, 0.04) 0%, transparent 60%);
    pointer-events: none;
    z-index: 0;
}

/* Top Utility Bar */
.vortex-topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;
    position: relative;
    z-index: 2;
}

.vtx-btn-icon {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    color: #94a3b8;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.2s;
    text-decoration: none;
}
.vtx-btn-icon:hover {
    background: rgba(255, 255, 255, 0.12);
    color: #fff;
}

.vtx-wallet-pill {
    display: flex;
    align-items: center;
    gap: 6px;
    background: rgba(15, 23, 42, 0.8);
    border: 1px solid rgba(245, 158, 11, 0.4);
    padding: 5px 14px;
    border-radius: 50px;
    box-shadow: 0 0 14px rgba(245, 158, 11, 0.2);
}
.vtx-wallet-amount {
    font-family: 'JetBrains Mono', monospace;
    font-weight: 800;
    font-size: 0.95rem;
    color: #fde047;
}

/* Logo Header */
.vortex-logo-box {
    text-align: center;
    margin-bottom: 6px;
    position: relative;
    z-index: 2;
}
.vortex-logo-text {
    font-family: 'Outfit', sans-serif;
    font-size: 1.65rem;
    font-weight: 900;
    font-style: italic;
    letter-spacing: 3px;
    background: linear-gradient(180deg, #ffffff 0%, #e9d5ff 30%, #c084fc 70%, #7e22ce 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    filter: drop-shadow(0 4px 14px rgba(168, 85, 247, 0.6));
    line-height: 1;
    margin: 0;
}
.vortex-logo-sub {
    font-size: 0.62rem;
    font-weight: 800;
    letter-spacing: 2.5px;
    color: #a855f7;
    text-transform: uppercase;
    margin-top: 2px;
    opacity: 0.9;
}

/* Active Ring Status Bar */
.rings-status-bar {
    display: flex;
    justify-content: center;
    gap: 8px;
    margin-bottom: 8px;
    position: relative;
    z-index: 2;
}
.ring-badge {
    padding: 3px 10px;
    border-radius: 50px;
    font-size: 0.68rem;
    font-weight: 800;
    letter-spacing: 0.8px;
    text-transform: uppercase;
    border: 1px solid transparent;
    transition: all 0.3s ease;
    opacity: 0.4;
}
.ring-badge.active {
    opacity: 1;
    transform: scale(1.05);
}
.ring-badge.ring-1 {
    background: rgba(2, 132, 199, 0.15);
    color: #38bdf8;
    border-color: rgba(56, 189, 248, 0.4);
}
.ring-badge.ring-1.active {
    box-shadow: 0 0 14px var(--vtx-blue-glow);
}
.ring-badge.ring-2 {
    background: rgba(34, 197, 94, 0.15);
    color: #4ade80;
    border-color: rgba(74, 222, 128, 0.4);
}
.ring-badge.ring-2.active {
    box-shadow: 0 0 14px var(--vtx-green-glow);
}
.ring-badge.ring-3 {
    background: rgba(239, 68, 68, 0.15);
    color: #f87171;
    border-color: rgba(248, 113, 113, 0.4);
}
.ring-badge.ring-3.active {
    box-shadow: 0 0 14px var(--vtx-red-glow);
}

/* 3D Wheel Arena Stage */
.wheel-stage {
    position: relative;
    width: 100%;
    max-width: 260px;
    aspect-ratio: 1;
    margin: 0 auto 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 2;
}

.wheel-svg-container {
    width: 100%;
    height: 100%;
    filter: drop-shadow(0 12px 30px rgba(0, 0, 0, 0.9));
    overflow: visible;
}

/* Rotating Groups Transition - High Velocity Spring Snap */
.vtx-ring-group {
    transform-origin: 230px 230px;
    transition: transform 1.75s cubic-bezier(0.14, 0.88, 0.24, 1.03);
    will-change: transform;
}

/* Top Pin / Pointer Marker */
.wheel-pointer {
    position: absolute;
    top: 0px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 25;
    pointer-events: none;
    filter: drop-shadow(0 2px 8px rgba(253, 224, 71, 0.95)) drop-shadow(0 0 16px rgba(239, 68, 68, 0.6));
    animation: pointerPulse 1.6s ease-in-out infinite;
}

@keyframes pointerPulse {
    0%, 100% { transform: translateX(-50%) translateY(0) scale(1); }
    50% { transform: translateX(-50%) translateY(2px) scale(1.08); }
}

/* Center Inner Water Core Styling & Animations */
.vtx-center-water-emoji {
    filter: drop-shadow(0 0 14px rgba(56, 189, 248, 0.95));
    animation: waterEmojiPulse 2.2s ease-in-out infinite;
    transform-origin: 230px 217px;
}
@keyframes waterEmojiPulse {
    0%, 100% {
        transform: scale(1);
        filter: drop-shadow(0 0 10px rgba(56, 189, 248, 0.8));
    }
    50% {
        transform: scale(1.14);
        filter: drop-shadow(0 0 22px rgba(56, 189, 248, 1)) drop-shadow(0 0 35px rgba(14, 165, 233, 0.8));
    }
}

.vtx-water-ripple-1 {
    animation: waterRipple 2.6s cubic-bezier(0.2, 0.8, 0.4, 1) infinite;
    transform-origin: 230px 230px;
}
.vtx-water-ripple-2 {
    animation: waterRipple 2.6s cubic-bezier(0.2, 0.8, 0.4, 1) infinite 1.3s;
    transform-origin: 230px 230px;
}
@keyframes waterRipple {
    0% {
        transform: scale(0.65);
        opacity: 0.85;
    }
    100% {
        transform: scale(1.18);
        opacity: 0;
    }
}

.vtx-water-swirl {
    animation: waterSwirl 10s linear infinite;
    transform-origin: 230px 230px;
}
@keyframes waterSwirl {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
}

.vtx-outer-leds circle {
    animation: ledBlink 1.4s ease-in-out infinite alternate;
}
@keyframes ledBlink {
    0% { opacity: 0.4; filter: drop-shadow(0 0 1px rgba(253, 224, 71, 0.4)); }
    100% { opacity: 1; filter: drop-shadow(0 0 6px rgba(253, 224, 71, 0.9)); }
}

/* Live Win / Payout Banner */
.payout-live-strip {
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: rgba(13, 17, 36, 0.85);
    border: 1px solid var(--vtx-border);
    border-radius: 14px;
    padding: 8px 14px;
    margin-bottom: 12px;
    position: relative;
    z-index: 2;
}
.payout-col-title {
    font-size: 0.65rem;
    font-weight: 700;
    text-transform: uppercase;
    color: #94a3b8;
    letter-spacing: 0.5px;
}
.payout-col-value {
    font-family: 'JetBrains Mono', monospace;
    font-weight: 800;
    font-size: 1.1rem;
    color: #fde047;
}
.multiplier-badge-live {
    font-family: 'JetBrains Mono', monospace;
    font-weight: 900;
    font-size: 1.15rem;
    background: linear-gradient(135deg, #a855f7, #ec4899);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
}

/* Bet Control Box */
.bet-control-box {
    background: rgba(15, 23, 42, 0.7);
    border: 1px solid var(--vtx-border);
    border-radius: 18px;
    padding: 10px 14px;
    margin-bottom: 14px;
    position: relative;
    z-index: 2;
}
.bet-label-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 6px;
}
.bet-label-text {
    font-size: 0.72rem;
    font-weight: 700;
    color: #94a3b8;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}
.bet-input-row {
    display: flex;
    align-items: center;
    gap: 8px;
}
.bet-btn-step {
    width: 38px;
    height: 38px;
    border-radius: 10px;
    background: #1e293b;
    border: 1px solid #334155;
    color: #fff;
    font-size: 1.1rem;
    font-weight: 800;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.15s;
}
.bet-btn-step:hover:not(:disabled) {
    background: #334155;
}
.bet-btn-step:active:not(:disabled) {
    transform: scale(0.95);
}
.bet-display-wrap {
    flex: 1;
    position: relative;
}
.bet-display-input {
    width: 100%;
    background: #090e1d;
    border: 1px solid #2a3d75;
    border-radius: 10px;
    color: #fde047;
    font-family: 'JetBrains Mono', monospace;
    font-weight: 800;
    font-size: 1.15rem;
    text-align: center;
    padding: 6px 10px;
}

/* Quick Presets */
.quick-presets-row {
    display: flex;
    gap: 6px;
    margin-top: 8px;
    overflow-x: auto;
}
.btn-preset {
    flex: 1;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.08);
    color: #cbd5e1;
    font-size: 0.72rem;
    font-weight: 700;
    padding: 4px 6px;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.2s;
    white-space: nowrap;
}
.btn-preset:hover {
    background: rgba(255, 255, 255, 0.1);
    color: #fff;
}

/* Primary Action Buttons Bar (Cashout, Hold to Spin, Part Cashout) */
.actions-bar {
    display: grid;
    grid-template-columns: 1fr 1.5fr 1fr;
    align-items: center;
    gap: 10px;
    position: relative;
    z-index: 2;
}

/* Secondary Action Buttons (Cashout & Part Payout) */
.btn-action-side {
    height: 60px;
    border-radius: 16px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    font-weight: 800;
    text-transform: uppercase;
    cursor: pointer;
    transition: all 0.2s ease;
    border: none;
    padding: 4px;
    text-decoration: none;
}
.btn-action-side:disabled {
    opacity: 0.35;
    cursor: not-allowed;
    filter: grayscale(1);
}

.btn-cashout-full {
    background: linear-gradient(145deg, #10b981 0%, #059669 100%);
    color: #ffffff;
    box-shadow: 0 4px 18px rgba(16, 185, 129, 0.4);
}
.btn-cashout-full:not(:disabled):hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 22px rgba(16, 185, 129, 0.6);
}

.btn-cashout-part {
    background: linear-gradient(145deg, #0284c7 0%, #0369a1 100%);
    color: #ffffff;
    box-shadow: 0 4px 18px rgba(2, 132, 199, 0.4);
}
.btn-cashout-part:not(:disabled):hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 22px rgba(2, 132, 199, 0.6);
}

.side-btn-title {
    font-size: 0.72rem;
    letter-spacing: 0.5px;
    line-height: 1.1;
}
.side-btn-amount {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.85rem;
    font-weight: 800;
    margin-top: 2px;
}

/* Giant Center "HOLD TO SPIN" Button */
.spin-main-btn {
    width: 100%;
    height: 74px;
    border-radius: 20px;
    background: linear-gradient(145deg, #a855f7 0%, #7e22ce 60%, #581c87 100%);
    border: 2px solid #c084fc;
    color: #ffffff;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    position: relative;
    overflow: hidden;
    box-shadow: 0 6px 25px rgba(168, 85, 247, 0.5), inset 0 2px 2px rgba(255, 255, 255, 0.3);
    transition: all 0.15s ease;
}
.spin-main-btn:not(:disabled):hover {
    box-shadow: 0 8px 32px rgba(168, 85, 247, 0.75);
    transform: translateY(-2px);
}
.spin-main-btn:active:not(:disabled), .spin-main-btn.holding {
    transform: scale(0.96);
    box-shadow: 0 2px 10px rgba(168, 85, 247, 0.4);
}
.spin-main-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

.spin-btn-icon {
    font-size: 1.4rem;
    line-height: 1;
    transition: transform 0.5s ease;
}
.spin-main-btn:not(:disabled):hover .spin-btn-icon,
.spin-main-btn.spinning .spin-btn-icon {
    animation: spinIcon 1s linear infinite;
}

@keyframes spinIcon {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
}

.spin-btn-text {
    font-family: 'Outfit', sans-serif;
    font-size: 0.85rem;
    font-weight: 900;
    letter-spacing: 1.5px;
    text-transform: uppercase;
    margin-top: 3px;
    text-shadow: 0 2px 6px rgba(0, 0, 0, 0.4);
}

/* Radial Progress overlay on Hold */
.hold-progress-fill {
    position: absolute;
    bottom: 0;
    left: 0;
    height: 4px;
    background: #fde047;
    width: 0%;
    transition: width 0.05s linear;
    box-shadow: 0 0 10px #fde047;
}

/* Blast Explosion Overlay */
.vortex-boom-overlay {
    position: absolute;
    inset: 0;
    background: radial-gradient(circle, rgba(239, 68, 68, 0.3) 0%, transparent 70%);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    z-index: 20;
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.3s;
}
.vortex-boom-overlay.show {
    opacity: 1;
    pointer-events: auto;
}

@media (max-width: 768px) {
    .vortex-wrapper { padding: 4px 2px 40px !important; }
    .vortex-cabinet { padding: 8px 8px !important; border-radius: 14px !important; }
    .vortex-logo-box { margin-bottom: 2px !important; }
    .vortex-logo-text { font-size: 1.5rem !important; }
    .vortex-logo-sub { font-size: 0.55rem !important; }
    .rings-status-bar { gap: 4px !important; margin-bottom: 4px !important; }
    .ring-badge { padding: 2px 8px !important; font-size: 0.62rem !important; }
    .wheel-stage {
        max-width: 210px !important;
        margin: 0 auto 6px !important;
    }
    .payout-live-strip { padding: 4px 8px !important; margin-bottom: 6px !important; border-radius: 10px !important; }
    .payout-col-title { font-size: 0.58rem !important; }
    .payout-col-val { font-size: 0.95rem !important; }
    .bet-control-card { padding: 8px !important; margin-bottom: 6px !important; border-radius: 12px !important; }
    .btn-action-side { height: 46px !important; border-radius: 12px !important; font-size: 0.75rem !important; }
    .btn-spin-hold { height: 46px !important; border-radius: 12px !important; }
    .btn-spin-hold-title { font-size: 0.95rem !important; }
}`;
