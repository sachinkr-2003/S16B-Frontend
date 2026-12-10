export const MINES_CSS = `:root {
    --mn-bg: #090e1d;
    --mn-card-bg: #111a33;
    --mn-border: #1e2e5c;
    --mn-gold: #f59e0b;
    --mn-gold-glow: rgba(245, 158, 11, 0.45);
    --mn-yellow: #fbbf24;
    --mn-green: #10b981;
    --mn-green-glow: rgba(16, 185, 129, 0.45);
    --mn-red: #ef4444;
    --mn-red-glow: rgba(239, 68, 68, 0.45);
    --mn-tile-bg: linear-gradient(145deg, #182346 0%, #111833 100%);
    --mn-tile-hover: linear-gradient(145deg, #202e5c 0%, #162044 100%);
    --mn-tile-border: #2a3d75;
}

body {
    background-color: var(--mn-bg);
    color: #f1f5f9;
    font-family: 'Plus Jakarta Sans', sans-serif;
}

.mines-page-container {
    max-width: 1280px;
    margin: 0 auto;
    padding-bottom: 60px;
}

/* Cabinet Shell */
.mines-cabinet {
    background: linear-gradient(180deg, #0d152d 0%, #080d1c 100%);
    border: 1px solid var(--mn-border);
    border-radius: 24px;
    box-shadow: 0 16px 40px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.08);
    padding: 12px 14px;
    position: relative;
    overflow: hidden;
    max-width: 440px;
    width: 100%;
}

/* Top Logo & Jackpot Banner */
.mines-header {
    text-align: center;
    margin-bottom: 12px;
    position: relative;
}

.mines-logo-text {
    font-family: 'Outfit', sans-serif;
    font-size: 1.65rem;
    font-weight: 900;
    letter-spacing: 2px;
    background: linear-gradient(180deg, #fef08a 0%, #f59e0b 60%, #b45309 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    text-shadow: 0 4px 18px rgba(245, 158, 11, 0.35);
    line-height: 1;
    font-style: italic;
}

.jackpot-banner {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    background: radial-gradient(circle, rgba(245, 158, 11, 0.15) 0%, rgba(13, 21, 45, 0.8) 100%);
    border: 1px solid rgba(245, 158, 11, 0.35);
    padding: 4px 14px;
    border-radius: 50px;
    margin-top: 4px;
}

.jackpot-tag {
    font-size: 0.72rem;
    font-weight: 800;
    color: #38bdf8;
    letter-spacing: 1px;
}

.jackpot-amount {
    font-family: 'JetBrains Mono', monospace;
    font-weight: 800;
    font-size: 1.05rem;
    color: #fde047;
    text-shadow: 0 0 10px rgba(253, 224, 71, 0.5);
}

/* Header Stat Badges */
.counters-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
    padding: 0 4px;
}

.counter-pill {
    display: flex;
    align-items: center;
    gap: 8px;
    background: #0f1830;
    border: 1px solid var(--mn-border);
    border-radius: 50px;
    padding: 4px 14px 4px 8px;
    font-size: 0.95rem;
    font-weight: 800;
}

.counter-pill.coins {
    color: #fbbf24;
    box-shadow: 0 0 14px rgba(251, 191, 36, 0.25);
}

.counter-pill.mines {
    color: #a855f7;
    box-shadow: 0 0 14px rgba(168, 85, 247, 0.25);
}

.pill-icon-coin, .pill-icon-bomb {
    width: 22px;
    height: 22px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}

/* Multiplier Ladder Strip */
.ladder-strip-container {
    position: relative;
    margin-bottom: 14px;
    overflow: hidden;
}

.ladder-strip {
    display: flex;
    gap: 6px;
    overflow-x: auto;
    padding: 4px 2px;
    scrollbar-width: none;
    scroll-behavior: smooth;
}
.ladder-strip::-webkit-scrollbar {
    display: none;
}

.ladder-pill {
    flex: 0 0 auto;
    background: #111a33;
    border: 1px solid #1e2c54;
    border-radius: 8px;
    padding: 5px 10px;
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.8rem;
    font-weight: 700;
    color: #94a3b8;
    transition: all 0.2s ease;
    text-align: center;
    min-width: 58px;
}

.ladder-pill.passed {
    background: rgba(16, 185, 129, 0.15);
    border-color: #10b981;
    color: #34d399;
}

.ladder-pill.current {
    background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
    border-color: #fde047;
    color: #000;
    font-weight: 800;
    box-shadow: 0 0 14px rgba(245, 158, 11, 0.6);
    transform: scale(1.08);
}

.ladder-pill.next {
    border-color: #38bdf8;
    color: #38bdf8;
    background: rgba(56, 189, 248, 0.12);
}

/* 5x5 MINES BOARD */
.mines-grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 6px;
    width: 100%;
    max-width: 290px;
    aspect-ratio: 1;
    margin: 0 auto 8px auto;
    perspective: 1000px;
}

.mine-tile {
    position: relative;
    width: 100%;
    height: 100%;
    border-radius: 10px;
    cursor: pointer;
    transform-style: preserve-3d;
    transition: transform 0.35s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.2s ease;
    user-select: none;
}

.mine-tile:hover:not(.revealed):not(.disabled) {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(56, 189, 248, 0.25);
}

.mine-tile.revealed {
    transform: rotateY(180deg);
    cursor: default;
}

.mine-tile.revealed .tile-front {
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
}

.mine-tile.revealed .tile-back {
    opacity: 1;
    visibility: visible;
    z-index: 5;
}

.mine-tile.disabled {
    cursor: not-allowed;
}

/* Tile Faces */
.tile-face {
    position: absolute;
    inset: 0;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    backface-visibility: hidden;
    -webkit-backface-visibility: hidden;
    transition: opacity 0.2s ease;
}

/* Tile Front (Hidden State) */
.tile-front {
    background: var(--mn-tile-bg);
    border: 1.5px solid var(--mn-tile-border);
    box-shadow: inset 0 1px 3px rgba(255, 255, 255, 0.12), 0 3px 6px rgba(0, 0, 0, 0.4);
}

.tile-front::after {
    content: '';
    width: 10px;
    height: 10px;
    border-radius: 3px;
    background: rgba(255, 255, 255, 0.05);
    border: 1px dashed rgba(255, 255, 255, 0.18);
}

/* Tile Back (Revealed State) */
.tile-back {
    transform: rotateY(180deg);
    border-radius: 10px;
    overflow: hidden;
    padding: 2px;
}

/* State Types */
.tile-back.is-coin {
    background: linear-gradient(145deg, #b45309 0%, #78350f 50%, #451a03 100%);
    border: 1.5px solid #fde047;
    box-shadow: 0 0 12px rgba(245, 158, 11, 0.45), inset 0 1px 3px rgba(255, 255, 255, 0.35);
    display: flex;
    align-items: center;
    justify-content: center;
}

.tile-back.is-bomb {
    background: linear-gradient(145deg, #4c0519 0%, #1a050a 100%);
    border: 1.5px solid #f43f5e;
    box-shadow: 0 0 14px rgba(244, 63, 94, 0.55);
    display: flex;
    align-items: center;
    justify-content: center;
}

.tile-back.is-jackpot {
    background: radial-gradient(circle, #78350f 0%, #1c0a00 100%);
    border: 1.5px solid #fde047;
    box-shadow: 0 0 16px rgba(234, 179, 8, 0.7);
    display: flex;
    align-items: center;
    justify-content: center;
}

.tile-back.is-dimmed {
    opacity: 0.45;
    filter: grayscale(20%);
}

/* 3D SVG Coin & Bomb Containers (Scaled to fit tiles cleanly) */
.coin-wrapper {
    width: 74%;
    height: 74%;
    max-width: 44px;
    max-height: 44px;
    display: flex;
    align-items: center;
    justify-content: center;
    filter: drop-shadow(0 2px 5px rgba(0, 0, 0, 0.5));
    animation: coinPop 0.35s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.gold-coin-svg {
    width: 100%;
    height: 100%;
    display: block;
}

.bomb-wrapper {
    width: 72%;
    height: 72%;
    max-width: 42px;
    max-height: 42px;
    display: flex;
    align-items: center;
    justify-content: center;
    filter: drop-shadow(0 2px 5px rgba(0, 0, 0, 0.5));
    animation: bombWiggle 0.4s ease;
}

.bomb-svg {
    width: 100%;
    height: 100%;
    display: block;
}

.chest-wrapper {
    width: 72%;
    height: 72%;
    max-width: 42px;
    max-height: 42px;
    display: flex;
    align-items: center;
    justify-content: center;
    animation: chestGlow 1s infinite alternate;
}

.chest-icon {
    font-size: 1.5rem;
    color: #fde047;
    filter: drop-shadow(0 0 10px rgba(251, 191, 36, 0.9));
}

@media (max-width: 768px) {
    .mines-container {
        padding: 4px 6px 40px !important;
    }
    .mines-logo-box {
        margin-bottom: 4px !important;
    }
    .mines-logo-text {
        font-size: 1.6rem !important;
    }
    .jackpot-banner {
        padding: 2px 10px !important;
        font-size: 0.72rem !important;
        margin-top: 2px !important;
    }
    .counters-bar {
        margin-bottom: 6px !important;
    }
    .counter-pill {
        padding: 2px 10px 2px 6px !important;
        font-size: 0.82rem !important;
    }
    .ladder-strip-container {
        margin-bottom: 8px !important;
    }
    .ladder-pill {
        padding: 3px 6px !important;
        font-size: 0.72rem !important;
        min-width: 48px !important;
    }
    .mines-grid {
        max-width: 255px !important;
        gap: 4px !important;
        margin: 0 auto 6px auto !important;
    }
    .mine-tile, .tile-face, .tile-back {
        border-radius: 8px !important;
    }
    .coin-wrapper, .bomb-wrapper, .chest-wrapper {
        width: 68% !important;
        height: 68% !important;
    }
    .deck-controls-card {
        padding: 6px !important;
        margin-bottom: 6px !important;
        border-radius: 12px !important;
    }
    .btn-deck-trigger {
        height: 44px !important;
        border-radius: 10px !important;
    }
    .btn-main-action {
        height: 44px !important;
        font-size: 1.02rem !important;
        border-radius: 10px !important;
    }
    .btn-icon-square {
        height: 44px !important;
        border-radius: 10px !important;
    }
}

@keyframes coinPop {
    0% { transform: scale(0.35) rotate(-25deg); opacity: 0; }
    70% { transform: scale(1.12) rotate(8deg); opacity: 1; }
    100% { transform: scale(1) rotate(0deg); opacity: 1; }
}

@keyframes bombWiggle {
    0%, 100% { transform: scale(1); }
    30% { transform: scale(1.2) rotate(-15deg); }
    60% { transform: scale(1.1) rotate(15deg); }
}

@keyframes chestGlow {
    from { transform: scale(1); filter: drop-shadow(0 0 8px rgba(251, 191, 36, 0.6)); }
    to { transform: scale(1.1); filter: drop-shadow(0 0 18px rgba(251, 191, 36, 1)); }
}

/* Screen Shake on Bomb Hit */
.shake-board {
    animation: boardShake 0.45s cubic-bezier(.36,.07,.19,.97) both;
}

@keyframes boardShake {
    10%, 90% { transform: translate3d(-3px, 0, 0); }
    20%, 80% { transform: translate3d(5px, 0, 0); }
    30%, 50%, 70% { transform: translate3d(-6px, 0, 0); }
    40%, 60% { transform: translate3d(6px, 0, 0); }
}

/* HUD Status Bar */
.hud-status-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: #090f20;
    border: 1px solid var(--mn-border);
    border-radius: 12px;
    padding: 8px 14px;
    margin-bottom: 12px;
    font-size: 0.88rem;
}

.hud-label {
    color: #94a3b8;
    font-weight: 600;
    margin-right: 4px;
}

.hud-value {
    font-family: 'JetBrains Mono', monospace;
    font-weight: 800;
}

/* Controls Deck */
.controls-deck {
    display: grid;
    grid-template-columns: 1fr 1fr 2fr 48px;
    gap: 8px;
    align-items: center;
}

.btn-deck-trigger {
    background: linear-gradient(180deg, #182346 0%, #111a33 100%);
    border: 1px solid #2a3d75;
    border-radius: 12px;
    padding: 9px 8px;
    color: #f1f5f9;
    font-weight: 700;
    font-size: 0.85rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    cursor: pointer;
    transition: all 0.2s ease;
    height: 52px;
}

.btn-deck-trigger:hover:not(:disabled) {
    border-color: #38bdf8;
    background: #1c2a54;
}

.btn-deck-trigger:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

.btn-deck-trigger .trigger-sub {
    font-size: 0.7rem;
    color: #94a3b8;
    font-weight: 600;
    text-transform: uppercase;
}

.btn-deck-trigger .trigger-val {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.95rem;
    color: #fde047;
}

/* Big Action Button (Play / Cashout) */
.btn-main-action {
    height: 52px;
    border-radius: 12px;
    border: none;
    font-family: 'Outfit', sans-serif;
    font-size: 1.15rem;
    font-weight: 800;
    letter-spacing: 0.5px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    cursor: pointer;
    transition: all 0.2s ease;
    text-transform: uppercase;
}

.btn-main-action.btn-start {
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    color: #fff;
    box-shadow: 0 4px 18px rgba(16, 185, 129, 0.45);
}
.btn-main-action.btn-start:hover:not(:disabled) {
    background: linear-gradient(135deg, #059669 0%, #047857 100%);
    transform: translateY(-1px);
    box-shadow: 0 6px 22px rgba(16, 185, 129, 0.6);
}

.btn-main-action.btn-cashout {
    background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
    color: #000;
    box-shadow: 0 4px 18px rgba(245, 158, 11, 0.5);
    animation: pulseCashout 1.2s infinite alternate;
}
.btn-main-action.btn-cashout:hover:not(:disabled) {
    background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
    transform: translateY(-1px);
}

@keyframes pulseCashout {
    from { box-shadow: 0 0 10px rgba(245, 158, 11, 0.5); }
    to { box-shadow: 0 0 20px rgba(245, 158, 11, 0.9); }
}

.btn-main-action:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none !important;
    box-shadow: none !important;
}

.btn-icon-square {
    width: 48px;
    height: 52px;
    background: #111a33;
    border: 1px solid var(--mn-border);
    border-radius: 12px;
    color: #94a3b8;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.15rem;
    cursor: pointer;
    transition: all 0.2s ease;
}
.btn-icon-square:hover:not(:disabled) {
    color: #f1f5f9;
    border-color: #38bdf8;
}
.btn-icon-square:disabled {
    opacity: 0.4;
    cursor: not-allowed;
}

/* Modal / Popups for Quick Bet & Mines Selection */
.mn-picker-popup {
    display: none;
    position: absolute;
    bottom: 74px;
    left: 18px;
    right: 18px;
    background: #0d1630;
    border: 1px solid #2a3d75;
    border-radius: 16px;
    padding: 16px;
    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.7);
    z-index: 50;
    animation: slideUp 0.2s ease;
}
.mn-picker-popup.show {
    display: block;
}

@keyframes slideUp {
    from { opacity: 0; transform: translateY(12px); }
    to { opacity: 1; transform: translateY(0); }
}

.chip-btn {
    background: #162040;
    border: 1px solid #253565;
    border-radius: 8px;
    color: #e2e8f0;
    font-family: 'JetBrains Mono', monospace;
    font-weight: 700;
    font-size: 0.85rem;
    padding: 7px 4px;
    text-align: center;
    cursor: pointer;
    transition: all 0.15s ease;
}
.chip-btn:hover {
    border-color: #38bdf8;
    color: #38bdf8;
    background: #1c2a54;
}
.chip-btn.active {
    background: #38bdf8;
    color: #000;
    border-color: #38bdf8;
}

/* Win Announcement Overlay */
.win-overlay-popup {
    display: none;
    position: absolute;
    top: 45%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: linear-gradient(135deg, rgba(16, 185, 129, 0.95) 0%, rgba(5, 150, 105, 0.95) 100%);
    border: 2px solid #a7f3d0;
    border-radius: 18px;
    padding: 16px 28px;
    text-align: center;
    z-index: 60;
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.8), 0 0 30px rgba(16, 185, 129, 0.6);
    animation: winZoom 0.35s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}
.win-overlay-popup.show {
    display: block;
}
@keyframes boardShake {
    0%, 100% { transform: translateX(0); }
    20% { transform: translateX(-7px) rotate(-0.6deg); }
    40% { transform: translateX(7px) rotate(0.6deg); }
    60% { transform: translateX(-5px); }
    80% { transform: translateX(5px); }
}
.shake-board {
    animation: boardShake 0.45s ease;
}

@keyframes winZoom {
    0% { transform: translate(-50%, -50%) scale(0.6); opacity: 0; }
    100% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
}

/* History & Info Tabs */
.info-card {
    background: linear-gradient(180deg, #0d152d 0%, #080d1c 100%);
    border: 1px solid var(--mn-border);
    border-radius: 24px;
    padding: 20px;
    box-shadow: 0 16px 40px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.08);
    width: 100%;
}

.nav-tabs-mn .nav-link {
    color: #94a3b8;
    border: none;
    font-weight: 700;
    font-size: 0.88rem;
    padding: 8px 18px;
    border-radius: 50px;
    background: transparent;
    transition: all 0.2s ease;
}
.nav-tabs-mn .nav-link.active {
    color: #f1f5f9;
    background: linear-gradient(135deg, #182346 0%, #202e5c 100%);
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.4);
}

@media (max-width: 991px) {
    .mines-page-container {
        padding-bottom: 90px;
    }
    .mines-cabinet {
        max-width: 480px;
        margin: 0 auto;
    }
    .info-card {
        max-width: 580px;
        margin: 0 auto;
    }
}

@media (max-width: 576px) {
    .mines-cabinet {
        padding: 14px 12px;
        border-radius: 18px;
    }
    .info-card {
        padding: 14px 12px;
        border-radius: 18px;
    }
    .mines-logo-text {
        font-size: 1.85rem;
    }
    .counters-bar {
        padding: 0;
    }
    .counter-pill {
        padding: 3px 10px;
        font-size: 0.85rem;
    }
    .jackpot-banner {
        padding: 3px 10px;
    }
    .jackpot-tag {
        font-size: 0.65rem;
    }
    .jackpot-amount {
        font-size: 0.95rem;
    }
}

@media (max-width: 420px) {
    .controls-deck {
        gap: 5px;
    }
    .btn-deck-trigger {
        padding: 6px 3px;
        height: 48px;
    }
    .btn-deck-trigger .trigger-val {
        font-size: 0.82rem;
    }
    .btn-main-action {
        height: 48px;
        font-size: 0.92rem;
        padding: 0 6px;
    }
    .btn-icon-square {
        width: 42px;
        height: 48px;
    }
}`;
