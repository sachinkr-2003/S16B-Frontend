export const ROULETTE_CSS = `/* ----------------------------------------------------
   EUROPEAN ROULETTE CASINO SUITE
   Deep Velvet Emerald Felt, Mahogany Wood & Gold Bevels
   ---------------------------------------------------- */
:root {
    --rl-bg: #060b17;
    --rl-felt: #0c3d26;
    --rl-felt-dark: #072417;
    --rl-felt-light: #125435;
    --rl-gold: #f59e0b;
    --rl-gold-glow: rgba(245, 158, 11, 0.45);
    --rl-red: #dc2626;
    --rl-black: #111827;
    --rl-green: #10b981;
    --rl-border: #1e2e5c;
}

body {
    background-color: var(--rl-bg);
    color: #f1f5f9;
    font-family: 'Plus Jakarta Sans', sans-serif;
}

.rl-container {
    max-width: 1280px;
    margin: 0 auto;
    padding-bottom: 70px;
}

/* Top Live Status Bar */
.rl-topbar {
    background: linear-gradient(135deg, rgba(13, 22, 48, 0.95) 0%, rgba(7, 12, 28, 0.98) 100%);
    border: 1px solid rgba(245, 158, 11, 0.25);
    border-radius: 18px;
    padding: 10px 18px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.6);
}

.rl-round-badge {
    background: rgba(0, 0, 0, 0.6);
    border: 1px solid rgba(245, 158, 11, 0.4);
    border-radius: 50px;
    padding: 4px 14px;
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.85rem;
    color: #fde047;
}

/* Circular Live Timer */
.rl-timer-pill {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: #090f22;
    border: 1px solid var(--rl-border);
    border-radius: 50px;
    padding: 4px 14px;
    font-weight: 800;
    font-size: 0.92rem;
}
.rl-timer-val {
    font-family: 'JetBrains Mono', monospace;
    font-size: 1.15rem;
    color: #38bdf8;
}
.rl-timer-val.warning {
    color: #ef4444;
    animation: timerBlink 0.6s infinite alternate;
}
@keyframes timerBlink {
    from { opacity: 1; transform: scale(1); }
    to { opacity: 0.5; transform: scale(1.1); }
}

/* Recent Winning Numbers Strip */
.recent-strip {
    display: flex;
    align-items: center;
    gap: 6px;
    overflow-x: auto;
    padding: 4px 0;
    scrollbar-width: none;
}
.recent-strip::-webkit-scrollbar { display: none; }

.num-pill {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-family: 'JetBrains Mono', monospace;
    font-weight: 800;
    font-size: 0.82rem;
    color: #ffffff;
    box-shadow: 0 3px 8px rgba(0, 0, 0, 0.5);
    flex-shrink: 0;
    transition: transform 0.2s ease;
}
.num-pill:hover { transform: scale(1.15); }
.num-pill.red { background: linear-gradient(135deg, #ef4444 0%, #b91c1c 100%); border: 1px solid #f87171; }
.num-pill.black { background: linear-gradient(135deg, #374151 0%, #111827 100%); border: 1px solid #6b7280; }
.num-pill.green { background: linear-gradient(135deg, #10b981 0%, #047857 100%); border: 1px solid #34d399; }

/* Main Arena Layout */
.rl-cabinet {
    background: linear-gradient(180deg, #0d1630 0%, #070c1b 100%);
    border: 1px solid var(--rl-border);
    border-radius: 24px;
    box-shadow: 0 16px 40px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.08);
    padding: 20px;
    position: relative;
    overflow: hidden;
}

/* 3D Wheel Stage */
.wheel-stage-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    position: relative;
}

.wheel-outer-wood {
    width: 320px;
    height: 320px;
    max-width: 100%;
    border-radius: 50%;
    background: radial-gradient(circle, #3d1c0a 0%, #200d04 70%, #120601 100%);
    border: 8px solid #4a230d;
    box-shadow: 0 15px 45px rgba(0, 0, 0, 0.9), inset 0 0 25px rgba(0, 0, 0, 0.8), 0 0 0 2px var(--rl-gold);
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto;
}

#rouletteCanvas {
    border-radius: 50%;
    display: block;
    box-shadow: inset 0 0 15px rgba(0, 0, 0, 0.8);
}

/* Winning Number Reveal Banner */
.win-reveal-card {
    display: none;
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    z-index: 40;
    background: rgba(7, 12, 28, 0.92);
    border: 2px solid var(--rl-gold);
    border-radius: 20px;
    padding: 16px 24px;
    text-align: center;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.9), 0 0 30px var(--rl-gold-glow);
    animation: zoomWin 0.35s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}
.win-reveal-card.show {
    display: block;
}
@keyframes zoomWin {
    from { transform: translate(-50%, -50%) scale(0.6); opacity: 0; }
    to { transform: translate(-50%, -50%) scale(1); opacity: 1; }
}

/* Green Felt Betting Board */
.felt-board {
    background: radial-gradient(ellipse at 50% 50%, var(--rl-felt-light) 0%, var(--rl-felt) 60%, var(--rl-felt-dark) 100%);
    border: 4px solid #2b1408;
    outline: 2px solid var(--rl-gold);
    border-radius: 18px;
    padding: 14px;
    box-shadow: inset 0 0 50px rgba(0, 0, 0, 0.7), 0 12px 30px rgba(0, 0, 0, 0.6);
    user-select: none;
    overflow-x: auto;
}

/* Numbers Grid Table */
.roulette-grid {
    display: grid;
    grid-template-columns: 48px repeat(12, 1fr) 52px;
    grid-template-rows: repeat(3, 44px);
    gap: 3px;
    min-width: 580px;
}

.zero-spot {
    grid-row: 1 / span 3;
    grid-column: 1;
    background: linear-gradient(135deg, #10b981 0%, #047857 100%);
    border: 1.5px solid #34d399;
    border-radius: 10px 0 0 10px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    position: relative;
    transition: all 0.15s ease;
}

.num-spot {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    font-family: 'JetBrains Mono', monospace;
    font-weight: 800;
    font-size: 1.05rem;
    cursor: pointer;
    position: relative;
    border-radius: 6px;
    transition: transform 0.1s ease, box-shadow 0.1s ease;
    border: 1px solid rgba(255, 255, 255, 0.15);
}
.num-spot:hover, .zero-spot:hover, .outside-spot:hover {
    transform: scale(1.05);
    z-index: 10;
    box-shadow: 0 0 12px rgba(245, 158, 11, 0.8);
}
.num-spot.red {
    background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%);
    color: #ffffff;
}
.num-spot.black {
    background: linear-gradient(135deg, #1f2937 0%, #111827 100%);
    color: #ffffff;
}

.col-spot {
    background: rgba(15, 23, 42, 0.7);
    border: 1.5px solid rgba(255, 255, 255, 0.2);
    border-radius: 0 8px 8px 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.75rem;
    font-weight: 800;
    color: #fde047;
    cursor: pointer;
    position: relative;
}

/* Outside Bets (Dozens & 1:1) */
.outside-grid-dozens {
    display: grid;
    grid-template-columns: 48px repeat(3, 1fr) 52px;
    gap: 3px;
    margin-top: 4px;
    min-width: 580px;
}
.outside-grid-simple {
    display: grid;
    grid-template-columns: 48px repeat(6, 1fr) 52px;
    gap: 3px;
    margin-top: 4px;
    min-width: 580px;
}

.outside-spot {
    background: rgba(15, 23, 42, 0.75);
    border: 1.5px solid rgba(255, 255, 255, 0.2);
    border-radius: 6px;
    height: 38px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    font-size: 0.78rem;
    font-weight: 800;
    cursor: pointer;
    position: relative;
    transition: all 0.15s ease;
    text-transform: uppercase;
    color: #f1f5f9;
}
.outside-spot.red-box {
    background: linear-gradient(135deg, #dc2626 0%, #7f1d1d 100%);
    color: #fff;
}
.outside-spot.black-box {
    background: linear-gradient(135deg, #1f2937 0%, #030712 100%);
    color: #fff;
}

/* Placed Chip Badge on Table Spot */
.chip-badge {
    position: absolute;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: radial-gradient(circle, #fde047 0%, #d97706 100%);
    color: #000;
    border: 2px dashed #ffffff;
    font-family: 'JetBrains Mono', monospace;
    font-weight: 900;
    font-size: 0.65rem;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 3px 6px rgba(0, 0, 0, 0.7);
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    pointer-events: none;
    z-index: 15;
    animation: chipDrop 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}
@keyframes chipDrop {
    from { transform: translate(-50%, -80%) scale(1.4); opacity: 0; }
    to { transform: translate(-50%, -50%) scale(1); opacity: 1; }
}

/* Chips Tray & Action Deck */
.chip-tray {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    padding: 10px 0;
    flex-wrap: wrap;
}

.casino-chip {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    font-family: 'JetBrains Mono', monospace;
    font-weight: 900;
    font-size: 0.75rem;
    cursor: pointer;
    position: relative;
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.6);
    transition: all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
    border: 3px dashed rgba(255, 255, 255, 0.6);
}
.casino-chip:hover { transform: translateY(-4px) scale(1.08); }
.casino-chip.active {
    transform: translateY(-6px) scale(1.15);
    box-shadow: 0 0 16px var(--rl-gold-glow);
    border-color: #ffffff;
}

.chip-10 { background: radial-gradient(circle, #38bdf8 0%, #0369a1 100%); color: #fff; }
.chip-50 { background: radial-gradient(circle, #fb923c 0%, #c2410c 100%); color: #fff; }
.chip-100 { background: radial-gradient(circle, #c084fc 0%, #7e22ce 100%); color: #fff; }
.chip-500 { background: radial-gradient(circle, #2dd4bf 0%, #0f766e 100%); color: #fff; }
.chip-1000 { background: radial-gradient(circle, #fde047 0%, #b45309 100%); color: #000; }
.chip-5000 { background: radial-gradient(circle, #f43f5e 0%, #881337 100%); color: #fff; }

/* Action Buttons Bar */
.actions-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    flex-wrap: wrap;
}

.btn-action-custom {
    border-radius: 12px;
    font-family: 'Outfit', sans-serif;
    font-weight: 800;
    font-size: 0.88rem;
    padding: 9px 18px;
    transition: all 0.2s ease;
    display: inline-flex;
    align-items: center;
    gap: 6px;
}

.btn-confirm-bets {
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    border: none;
    color: #ffffff;
    box-shadow: 0 4px 14px rgba(16, 185, 129, 0.45);
}
.btn-confirm-bets:hover:not(:disabled) {
    background: linear-gradient(135deg, #059669 0%, #047857 100%);
    transform: translateY(-2px);
}

@media (max-width: 991px) {
    .rl-container { padding-bottom: 90px; }
    .wheel-outer-wood { width: 270px; height: 270px; }
    #rouletteCanvas { width: 250px; height: 250px; }
}

@media (max-width: 768px) {
    .container-xl { padding-left: 4px !important; padding-right: 4px !important; }
    .rl-container { padding: 4px 2px 40px !important; }
    .rl-topbar { padding: 6px 10px !important; margin-bottom: 6px !important; }
    .rl-cabinet { padding: 8px 6px !important; border-radius: 14px !important; }
    .wheel-outer-wood { width: 165px !important; height: 165px !important; border-width: 4px !important; }
    #rouletteCanvas { width: 152px !important; height: 152px !important; }
    .wheel-stage-container { margin-bottom: 4px !important; }
    .recent-strip .num-pill { width: 26px !important; height: 26px !important; font-size: 0.72rem !important; }
    .rl-timer-pill { padding: 2px 10px !important; font-size: 0.82rem !important; }
    .rl-timer-val { font-size: 0.95rem !important; }
    .num-spot { font-size: 0.85rem !important; }
    .zero-spot { font-size: 0.85rem !important; }
    .outside-spot { height: 32px !important; font-size: 0.72rem !important; }
    .col-spot { font-size: 0.7rem !important; }
    .chip-tray { gap: 6px !important; padding: 6px 0 !important; }
    .casino-chip { width: 38px !important; height: 38px !important; font-size: 0.7rem !important; }
    .actions-bar { gap: 4px !important; }
    .btn-action-custom { padding: 6px 10px !important; font-size: 0.78rem !important; }
}`;
