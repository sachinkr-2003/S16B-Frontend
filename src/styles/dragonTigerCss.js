export const DRAGON_TIGER_CSS = `/* ----------------------------------------------------
   DRAGON TIGER LIVE CASINO SUITE
   Royal Red Dragon vs Electric Azure Tiger
   ---------------------------------------------------- */
:root {
    --dt-dragon-red: #ef4444;
    --dt-dragon-glow: rgba(239, 68, 68, 0.55);
    --dt-dragon-gradient: linear-gradient(135deg, #dc2626 0%, #7f1d1d 100%);
    --dt-tiger-blue: #3b82f6;
    --dt-tiger-glow: rgba(59, 130, 246, 0.55);
    --dt-tiger-gradient: linear-gradient(135deg, #2563eb 0%, #1e3a8a 100%);
    --dt-tie-green: #10b981;
    --dt-tie-glow: rgba(16, 185, 129, 0.55);
    --dt-gold: #f59e0b;
    --dt-gold-light: #fef08a;
}

body {
    background-color: #030712;
    color: #f8fafc;
    font-family: 'Plus Jakarta Sans', sans-serif;
}

.dt-arena-container {
    max-width: 1240px;
    margin: 0 auto;
    padding-bottom: 60px;
}

/* Top Navigation Bar */
.dt-topbar {
    background: linear-gradient(135deg, rgba(15, 23, 42, 0.95) 0%, rgba(3, 7, 18, 0.98) 100%);
    border: 1px solid rgba(245, 158, 11, 0.25);
    border-radius: 18px;
    backdrop-filter: blur(12px);
    padding: 10px 18px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.7);
}

.dt-round-pill {
    background: rgba(0, 0, 0, 0.6);
    border: 1px solid rgba(245, 158, 11, 0.4);
    border-radius: 50px;
    padding: 4px 14px;
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.85rem;
    color: var(--dt-gold-light);
    display: inline-flex;
    align-items: center;
    gap: 6px;
}

/* Velvet Casino Battle Table */
.dt-felt-table {
    background: radial-gradient(ellipse at 50% 30%, #1e1b4b 0%, #0f172a 55%, #030712 100%);
    border: 5px solid #2e1065;
    outline: 2px solid var(--dt-gold);
    border-radius: 28px;
    position: relative;
    overflow: hidden;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.85), inset 0 0 80px rgba(0, 0, 0, 0.8);
    padding: 14px 18px 18px;
    margin-top: 10px;
}

.dt-felt-table::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0; bottom: 0;
    background: radial-gradient(circle at center, rgba(255, 255, 255, 0.03) 0%, transparent 70%);
    pointer-events: none;
}

/* Dealer Stage & Central Timer */
.dt-dealer-stage {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    position: relative;
    z-index: 5;
    margin-bottom: 12px;
}

.dt-timer-wrap {
    position: relative;
    width: 76px;
    height: 76px;
    margin: 4px 0;
}

.dt-timer-svg {
    transform: rotate(-90deg);
    width: 76px;
    height: 76px;
}

.dt-timer-circle-bg {
    fill: rgba(0, 0, 0, 0.55);
    stroke: rgba(255, 255, 255, 0.12);
    stroke-width: 7;
}

.dt-timer-circle-progress {
    fill: none;
    stroke: #10b981;
    stroke-width: 7;
    stroke-linecap: round;
    stroke-dasharray: 283;
    stroke-dashoffset: 0;
    transition: stroke-dashoffset 0.9s linear, stroke 0.4s ease;
}

.dt-timer-center-text {
    position: absolute;
    top: 0; left: 0; width: 100%; height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
}

.dt-timer-seconds {
    font-family: 'JetBrains Mono', monospace;
    font-size: 1.45rem;
    font-weight: 800;
    color: #ffffff;
    line-height: 1;
    text-shadow: 0 2px 10px rgba(0, 0, 0, 0.9);
}

.dt-timer-label {
    font-size: 0.58rem;
    font-weight: 700;
    text-transform: uppercase;
    color: rgba(255, 255, 255, 0.7);
    letter-spacing: 0.5px;
}

.dt-phase-banner {
    background: rgba(0, 0, 0, 0.65);
    border: 1px solid rgba(255, 255, 255, 0.15);
    border-radius: 30px;
    padding: 4px 16px;
    font-size: 0.8rem;
    font-weight: 700;
    letter-spacing: 0.5px;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.4);
    transition: all 0.3s ease;
}

/* ----------------------------------------------------
   BATTLE ARENA: DRAGON (LEFT) VS TIGER (RIGHT)
   ---------------------------------------------------- */
.dt-battle-arena {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    gap: 16px;
    align-items: stretch;
    position: relative;
    z-index: 4;
    margin-bottom: 16px;
}

.dt-team-zone {
    background: rgba(0, 0, 0, 0.45);
    border: 2px solid rgba(255, 255, 255, 0.1);
    border-radius: 24px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    align-items: center;
    position: relative;
    transition: all 0.35s ease;
}

.dt-zone-dragon {
    border-color: rgba(239, 68, 68, 0.45);
    box-shadow: inset 0 0 45px rgba(239, 68, 68, 0.15);
}
.dt-zone-dragon.winner-pulse {
    border-color: #f87171;
    box-shadow: 0 0 35px var(--dt-dragon-glow), inset 0 0 60px rgba(239, 68, 68, 0.35);
    animation: pulseWinner 1.5s infinite;
}

.dt-zone-tiger {
    border-color: rgba(59, 130, 246, 0.45);
    box-shadow: inset 0 0 45px rgba(59, 130, 246, 0.15);
}
.dt-zone-tiger.winner-pulse {
    border-color: #60a5fa;
    box-shadow: 0 0 35px var(--dt-tiger-glow), inset 0 0 60px rgba(59, 130, 246, 0.35);
    animation: pulseWinner 1.5s infinite;
}

@keyframes pulseWinner {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.02); }
}

.dt-zone-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    margin-bottom: 10px;
    padding: 0 6px;
}

.dt-zone-title {
    font-size: 1.15rem;
    font-weight: 800;
    letter-spacing: 1px;
    display: flex;
    align-items: center;
    gap: 8px;
}

.dt-vs-badge-col {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 0 6px;
}

.dt-vs-circle {
    width: 52px;
    height: 52px;
    border-radius: 50%;
    background: linear-gradient(135deg, #f59e0b, #b45309);
    color: #000;
    font-weight: 900;
    font-size: 1.1rem;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 4px 18px rgba(245, 158, 11, 0.5);
    border: 2px solid #fff;
}

/* ----------------------------------------------------
   3D PLAYING CARD REVEAL ANIMATIONS
   ---------------------------------------------------- */
.dt-card-slot {
    width: 100px;
    height: 145px;
    perspective: 1000px;
    margin: 8px 0;
}

.dt-card-inner {
    width: 100%;
    height: 100%;
    position: relative;
    transform-style: preserve-3d;
    transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
    border-radius: 12px;
}

.dt-card-inner.flipped {
    transform: rotateY(180deg);
}

.dt-card-face {
    position: absolute;
    width: 100%;
    height: 100%;
    backface-visibility: hidden;
    -webkit-backface-visibility: hidden;
    border-radius: 12px;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.6);
    overflow: hidden;
}

.dt-card-back {
    background: linear-gradient(135deg, #7f1d1d 0%, #311010 100%);
    border: 3px solid var(--dt-gold);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: var(--dt-gold);
}

.dt-card-front {
    background: #ffffff;
    color: #0f172a;
    transform: rotateY(180deg);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 8px 10px;
    border: 2px solid #e2e8f0;
}
.dt-card-front.card-red {
    color: #dc2626;
}
.dt-card-front.card-black {
    color: #0f172a;
}

.dt-card-corner-top {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    line-height: 1;
    font-family: 'JetBrains Mono', monospace;
}
.dt-card-corner-bottom {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    line-height: 1;
    font-family: 'JetBrains Mono', monospace;
    transform: rotate(180deg);
}
.dt-card-val {
    font-size: 1.25rem;
    font-weight: 900;
}
.dt-card-sym {
    font-size: 1rem;
}
.dt-card-center-sym {
    font-size: 2.2rem;
    text-align: center;
    line-height: 1;
}

/* ----------------------------------------------------
   BETTING BOARD & CHIPS
   ---------------------------------------------------- */
.dt-bet-grid-main {
    display: grid;
    grid-template-columns: 1.5fr 1fr 1fr 1.5fr;
    gap: 12px;
    margin-bottom: 12px;
}

.dt-bet-box {
    border-radius: 16px;
    padding: 16px 12px;
    text-align: center;
    cursor: pointer;
    position: relative;
    overflow: hidden;
    transition: all 0.25s ease;
    border: 2px solid transparent;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 105px;
}

.dt-bet-box:hover:not(.locked) {
    transform: translateY(-3px);
    filter: brightness(1.15);
}

.dt-bet-box.selected {
    border-color: #fff !important;
    box-shadow: 0 0 20px rgba(255, 255, 255, 0.4) !important;
}

.dt-box-dragon {
    background: linear-gradient(135deg, rgba(220, 38, 38, 0.25) 0%, rgba(127, 29, 29, 0.45) 100%);
    border-color: rgba(239, 68, 68, 0.5);
}
.dt-box-dragon:hover {
    border-color: var(--dt-dragon-red);
    box-shadow: 0 8px 25px var(--dt-dragon-glow);
}

.dt-box-tiger {
    background: linear-gradient(135deg, rgba(37, 99, 235, 0.25) 0%, rgba(30, 58, 138, 0.45) 100%);
    border-color: rgba(59, 130, 246, 0.5);
}
.dt-box-tiger:hover {
    border-color: var(--dt-tiger-blue);
    box-shadow: 0 8px 25px var(--dt-tiger-glow);
}

.dt-box-tie {
    background: linear-gradient(135deg, rgba(16, 185, 129, 0.25) 0%, rgba(4, 120, 87, 0.45) 100%);
    border-color: rgba(16, 185, 129, 0.5);
}
.dt-box-tie:hover {
    border-color: var(--dt-tie-green);
    box-shadow: 0 8px 25px var(--dt-tie-glow);
}

.dt-box-suited {
    background: linear-gradient(135deg, rgba(245, 158, 11, 0.25) 0%, rgba(180, 83, 9, 0.45) 100%);
    border-color: rgba(245, 158, 11, 0.5);
}
.dt-box-suited:hover {
    border-color: var(--dt-gold);
    box-shadow: 0 8px 25px rgba(245, 158, 11, 0.5);
}

.dt-bet-title {
    font-size: 1.1rem;
    font-weight: 800;
    letter-spacing: 0.5px;
    margin-bottom: 2px;
}

.dt-bet-odds {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.82rem;
    font-weight: 700;
    color: var(--dt-gold-light);
}

.dt-bet-amount-badge {
    background: rgba(0, 0, 0, 0.7);
    border: 1px solid var(--dt-gold);
    border-radius: 50px;
    padding: 2px 10px;
    font-size: 0.75rem;
    font-weight: 800;
    color: #fff;
    margin-top: 6px;
}

/* Side Bets Grid */
.dt-side-bets-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    margin-bottom: 14px;
}

.dt-side-subgrid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
}

.dt-side-chip-btn {
    background: rgba(0, 0, 0, 0.4);
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 12px;
    padding: 8px 4px;
    text-align: center;
    cursor: pointer;
    transition: all 0.2s ease;
}
.dt-side-chip-btn:hover:not(.locked) {
    border-color: var(--dt-gold);
    background: rgba(255, 255, 255, 0.08);
}
.dt-side-chip-title {
    font-size: 0.75rem;
    font-weight: 800;
    color: #f1f5f9;
    display: block;
}
.dt-side-chip-mult {
    font-size: 0.65rem;
    color: #94a3b8;
    font-family: 'JetBrains Mono', monospace;
}

/* Chip Selector Bar */
.dt-chip-tray {
    background: rgba(0, 0, 0, 0.6);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 20px;
    padding: 10px 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: wrap;
}

.dt-chips-list {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
}

.dt-casino-chip {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 800;
    font-size: 0.72rem;
    cursor: pointer;
    border: 3px dashed #fff;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
    transition: all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
    color: #fff;
    user-select: none;
}
.dt-casino-chip:hover {
    transform: scale(1.15) translateY(-3px);
}
.dt-casino-chip.active {
    transform: scale(1.2) translateY(-4px);
    box-shadow: 0 0 16px var(--dt-gold);
    border-style: solid;
}

.chip-10 { background: radial-gradient(circle, #3b82f6, #1d4ed8); }
.chip-50 { background: radial-gradient(circle, #10b981, #047857); }
.chip-100 { background: radial-gradient(circle, #ef4444, #991b1b); }
.chip-500 { background: radial-gradient(circle, #8b5cf6, #5b21b6); }
.chip-1k { background: radial-gradient(circle, #f59e0b, #b45309); color: #000 !important; }
.chip-5k { background: radial-gradient(circle, #ec4899, #9d174d); }

/* ----------------------------------------------------
   BEAD PLATE / ROAD MAP
   ---------------------------------------------------- */
.dt-bead-plate-card {
    background: rgba(15, 23, 42, 0.75);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 20px;
    padding: 16px;
    margin-top: 16px;
}

.dt-bead-grid {
    display: grid;
    grid-auto-flow: column;
    grid-template-rows: repeat(5, 28px);
    gap: 5px;
    overflow-x: auto;
    padding: 6px 0;
    scrollbar-width: thin;
}

.dt-bead-cell {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 800;
    font-size: 0.72rem;
    color: #fff;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.4);
}

.bead-dragon { background: #dc2626; border: 1px solid #f87171; }
.bead-tiger { background: #2563eb; border: 1px solid #60a5fa; }
.bead-tie { background: #10b981; border: 1px solid #34d399; }
.bead-suited { background: #f59e0b; border: 2px solid #fff; color: #000; }

/* ----------------------------------------------------
   BOTTOM TABBED DATA: MY BETS, BEAD PLATE, ROUND HISTORY, RULES
   ---------------------------------------------------- */
.dt-bottom-tabs-card {
    background: rgba(10, 16, 28, 0.95);
    border: 1px solid rgba(255, 255, 255, 0.1) !important;
    border-radius: 22px;
    padding: 16px;
    margin-top: 18px;
    box-shadow: 0 10px 35px rgba(0, 0, 0, 0.7);
}

.dt-nav-tabs {
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    gap: 8px;
}

.dt-nav-tabs .nav-link {
    color: #94a3b8;
    border: none;
    border-bottom: 2px solid transparent;
    border-radius: 0;
    font-weight: 700;
    font-size: 0.88rem;
    padding: 9px 18px;
    transition: all 0.25s ease;
    background: transparent;
}

.dt-nav-tabs .nav-link:hover {
    color: #f1f5f9;
    border-bottom-color: rgba(245, 158, 11, 0.5);
}

.dt-nav-tabs .nav-link.active {
    color: #f59e0b;
    background: transparent;
    border-bottom: 2px solid #f59e0b;
}

.dt-table-card {
    background: #ffffff;
    border-radius: 16px;
    overflow: hidden;
    border: 1px solid #e2e8f0;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.dt-table {
    --bs-table-bg: #ffffff !important;
    background-color: #ffffff !important;
    color: #1e293b !important;
    font-size: 0.84rem;
    border-color: #e2e8f0 !important;
    margin-bottom: 0;
}

.dt-table thead th {
    background: #f8fafc !important;
    color: #475569 !important;
    font-weight: 800;
    text-transform: uppercase;
    font-size: 0.72rem;
    letter-spacing: 0.5px;
    border-bottom: 2px solid #e2e8f0 !important;
    padding: 12px 14px;
    white-space: nowrap;
}

.dt-table tbody td {
    background: #ffffff !important;
    color: #1e293b !important;
    padding: 12px 14px;
    border-bottom: 1px solid #f1f5f9 !important;
    vertical-align: middle;
    white-space: nowrap;
}

.dt-table tbody tr:hover td {
    background: #f8fafc !important;
}

.badge-dragon-bet {
    background: linear-gradient(135deg, #dc2626, #b91c1c);
    color: #fff;
}
.badge-tiger-bet {
    background: linear-gradient(135deg, #2563eb, #1d4ed8);
    color: #fff;
}
.badge-tie-bet {
    background: linear-gradient(135deg, #10b981, #047857);
    color: #fff;
}
.badge-suited-tie-bet {
    background: linear-gradient(135deg, #fbbf24, #d97706);
    color: #000;
    font-weight: 700;
}
.badge-side-bet {
    background: #e2e8f0;
    color: #1e293b;
    border: 1px solid #cbd5e1;
    font-weight: 700;
}

.dt-rules-table {
    background: rgba(0, 0, 0, 0.45) !important;
    color: #e2e8f0 !important;
    border-color: rgba(255, 255, 255, 0.1) !important;
}
.dt-rules-table th {
    background: rgba(0, 0, 0, 0.7) !important;
    color: #f59e0b !important;
    border-bottom: 1px solid rgba(255, 255, 255, 0.15) !important;
    padding: 8px 12px !important;
}
.dt-rules-table td {
    background: transparent !important;
    color: #cbd5e1 !important;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08) !important;
    padding: 8px 12px !important;
}

@media (max-width: 768px) {
    .dt-bet-grid-main {
        grid-template-columns: 1fr 1fr;
    }
    .dt-battle-arena {
        grid-template-columns: 1fr;
        gap: 10px;
    }
    .dt-vs-badge-col {
        display: none;
    }
}`;
