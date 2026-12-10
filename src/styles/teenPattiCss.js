export const TEEN_PATTI_CSS = `/* ----------------------------------------------------
   20-20 TEEN PATTI CASINO SUITE
   Luxury Emerald Green Felt Table & Gold Trims
   ---------------------------------------------------- */
:root {
    --tp-felt: #0c432d;
    --tp-felt-dark: #062619;
    --tp-felt-light: #125e3f;
    --tp-gold: #d4af37;
    --tp-gold-light: #fbe277;
    --tp-gold-dark: #aa820a;
    --tp-player-a: #2563eb;
    --tp-player-a-glow: rgba(37, 99, 235, 0.55);
    --tp-player-b: #dc2626;
    --tp-player-b-glow: rgba(220, 38, 38, 0.55);
    --tp-tie: #059669;
    --tp-tie-glow: rgba(5, 150, 105, 0.55);
}

body {
    background-color: #030811;
    color: #f1f5f9;
    font-family: 'Plus Jakarta Sans', sans-serif;
}

.tp-arena-container {
    max-width: 1200px;
    margin: 0 auto;
    padding-bottom: 50px;
}

/* Top Navigation Glass Bar */
.tp-topbar {
    background: linear-gradient(135deg, rgba(15, 23, 42, 0.95) 0%, rgba(7, 12, 24, 0.98) 100%);
    border: 1px solid rgba(212, 175, 55, 0.25);
    border-radius: 18px;
    backdrop-filter: blur(12px);
    padding: 10px 18px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.6);
}

.tp-round-pill {
    background: rgba(0, 0, 0, 0.5);
    border: 1px solid rgba(212, 175, 55, 0.4);
    border-radius: 50px;
    padding: 5px 14px;
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.85rem;
    color: var(--tp-gold-light);
    display: inline-flex;
    align-items: center;
    gap: 6px;
}

/* Green Felt Gaming Table */
.tp-felt-table {
    background: radial-gradient(ellipse at 50% 40%, var(--tp-felt-light) 0%, var(--tp-felt) 55%, var(--tp-felt-dark) 100%);
    border: 6px solid #2e1a0d;
    outline: 2px solid var(--tp-gold);
    border-radius: 28px;
    position: relative;
    overflow: hidden;
    box-shadow: 0 15px 40px rgba(0, 0, 0, 0.7), inset 0 0 60px rgba(0, 0, 0, 0.6);
    padding: 12px 16px 14px;
    margin-top: 8px;
}

.tp-felt-table::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0; bottom: 0;
    background: radial-gradient(circle at center, rgba(255, 255, 255, 0.05) 0%, transparent 70%);
    pointer-events: none;
}

/* Dealer Box & Shoe */
.tp-dealer-stage {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    position: relative;
    z-index: 5;
    margin-bottom: 8px;
}

.tp-shoe-box {
    background: linear-gradient(145deg, #1e293b, #0f172a);
    border: 1px solid var(--tp-gold);
    border-radius: 8px;
    padding: 3px 12px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 1px;
    color: var(--tp-gold-light);
    text-transform: uppercase;
}

/* Circular SVG Timer */
.tp-timer-wrap {
    position: relative;
    width: 68px;
    height: 68px;
    margin: 4px 0;
}

.tp-timer-svg {
    transform: rotate(-90deg);
    width: 68px;
    height: 68px;
}

.tp-timer-circle-bg {
    fill: rgba(0, 0, 0, 0.45);
    stroke: rgba(255, 255, 255, 0.12);
    stroke-width: 7;
}

.tp-timer-circle-progress {
    fill: none;
    stroke: #10b981;
    stroke-width: 7;
    stroke-linecap: round;
    stroke-dasharray: 283;
    stroke-dashoffset: 0;
    transition: stroke-dashoffset 0.9s linear, stroke 0.4s ease;
}

.tp-timer-center-text {
    position: absolute;
    top: 0; left: 0; width: 100%; height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
}

.tp-timer-seconds {
    font-family: 'JetBrains Mono', monospace;
    font-size: 1.35rem;
    font-weight: 800;
    color: #ffffff;
    line-height: 1;
    text-shadow: 0 2px 8px rgba(0, 0, 0, 0.8);
}

.tp-timer-label {
    font-size: 0.55rem;
    font-weight: 700;
    text-transform: uppercase;
    color: rgba(255, 255, 255, 0.7);
    letter-spacing: 0.5px;
}

/* Live Phase Banner */
.tp-phase-banner {
    background: rgba(0, 0, 0, 0.6);
    border: 1px solid rgba(255, 255, 255, 0.15);
    border-radius: 30px;
    padding: 3px 14px;
    font-size: 0.78rem;
    font-weight: 700;
    letter-spacing: 0.5px;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.4);
    transition: all 0.3s ease;
}

/* ====================================================
   3D PLAYING CARDS & DEALING ARENA
   ==================================================== */
.tp-battle-arena {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    gap: 14px;
    align-items: stretch;
    position: relative;
    z-index: 4;
}

/* Team Zone Card (Player A / Player B) */
.tp-team-zone {
    background: rgba(0, 0, 0, 0.4);
    border: 2px solid rgba(255, 255, 255, 0.1);
    border-radius: 22px;
    padding: 18px 14px;
    display: flex;
    flex-direction: column;
    align-items: center;
    position: relative;
    transition: all 0.35s ease;
}

.tp-zone-a {
    border-color: rgba(37, 99, 235, 0.45);
    box-shadow: inset 0 0 40px rgba(37, 99, 235, 0.15);
}
.tp-zone-a.winner-pulse {
    border-color: #60a5fa;
    box-shadow: 0 0 35px var(--tp-player-a-glow), inset 0 0 50px rgba(37, 99, 235, 0.3);
}

.tp-zone-b {
    border-color: rgba(220, 38, 38, 0.45);
    box-shadow: inset 0 0 40px rgba(220, 38, 38, 0.15);
}
.tp-zone-b.winner-pulse {
    border-color: #f87171;
    box-shadow: 0 0 35px var(--tp-player-b-glow), inset 0 0 50px rgba(220, 38, 38, 0.3);
}

.tp-zone-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    margin-bottom: 8px;
    padding: 0 6px;
    min-height: 26px;
    height: 26px;
}

.tp-zone-title {
    font-size: 1.05rem;
    font-weight: 800;
    letter-spacing: 1px;
    display: flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
}

.tp-rank-badge {
    font-size: 0.7rem;
    font-weight: 700;
    padding: 2px 8px;
    border-radius: 20px;
    background: rgba(0, 0, 0, 0.6);
    border: 1px solid rgba(255, 255, 255, 0.2);
    color: #f8fafc;
    height: 22px;
    line-height: 18px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 150px;
    display: inline-flex;
    align-items: center;
    transition: all 0.3s;
    flex-shrink: 0;
}

/* 3-Card Rack Container */
.tp-cards-rack {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 8px;
    height: 94px;
    min-height: 94px;
    max-height: 94px;
    margin-bottom: 8px;
    position: relative;
}

/* 3D Flip Card Container */
.tp-card-3d {
    width: 64px;
    height: 94px;
    position: relative;
    transform-style: preserve-3d;
    -webkit-transform-style: preserve-3d;
    transition: transform 0.5s ease-in-out;
    transform-origin: 50% 50%;
    border-radius: 8px;
    flex-shrink: 0;
    perspective: 800px;
    -webkit-perspective: 800px;
}

.tp-card-3d.flipped {
    transform: rotateY(180deg);
}

.tp-card-face {
    position: absolute !important;
    top: 0 !important;
    left: 0 !important;
    right: 0 !important;
    bottom: 0 !important;
    width: 100% !important;
    height: 100% !important;
    -webkit-backface-visibility: hidden !important;
    backface-visibility: hidden !important;
    border-radius: 8px;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.5);
    overflow: hidden;
    box-sizing: border-box !important;
    margin: 0 !important;
}

/* Card Back (Classic Royal Red / Pattern) */
.tp-card-back {
    background: linear-gradient(135deg, #7f1d1d 0%, #450a0a 100%);
    border: 2px solid var(--tp-gold);
    display: flex;
    align-items: center;
    justify-content: center;
    transform: rotateY(0deg);
    -webkit-transform: rotateY(0deg);
    z-index: 2;
}

.tp-card-back::before {
    content: '';
    position: absolute;
    width: 84%;
    height: 88%;
    border: 1px dashed rgba(212, 175, 55, 0.5);
    border-radius: 6px;
}

.tp-card-back-icon {
    font-size: 1.15rem;
    color: var(--tp-gold-light);
    opacity: 0.9;
    text-shadow: 0 2px 4px rgba(0, 0, 0, 0.6);
}

/* Card Front */
.tp-card-front {
    background: #ffffff;
    color: #0f172a;
    transform: rotateY(180deg);
    -webkit-transform: rotateY(180deg);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 4px 5px;
    border: 2px solid #cbd5e1;
    user-select: none;
    z-index: 1;
}

.tp-card-front.card-red {
    color: #dc2626;
}
.tp-card-front.card-black {
    color: #0f172a;
}

.tp-card-corner-top, .tp-card-corner-bottom {
    line-height: 1;
    font-weight: 800;
    font-family: 'JetBrains Mono', 'Courier New', monospace;
    font-size: 0.8rem;
    display: flex;
    flex-direction: column;
    align-items: center;
}

.tp-card-corner-bottom {
    transform: rotate(180deg);
}

.tp-card-suit-center {
    font-size: 1.45rem;
    line-height: 1;
    text-align: center;
}

/* Bet Buttons on Zones */
.tp-bet-slot-btn {
    width: 100%;
    background: linear-gradient(145deg, rgba(15, 23, 42, 0.8), rgba(7, 12, 24, 0.95));
    border: 2px solid rgba(255, 255, 255, 0.15);
    border-radius: 12px;
    padding: 8px 12px;
    cursor: pointer;
    transition: all 0.2s ease;
    text-align: left;
    position: relative;
    overflow: hidden;
    user-select: none;
}

.tp-bet-slot-btn:hover:not(:disabled) {
    transform: translateY(-2px);
    border-color: var(--tp-gold);
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.5);
}

.tp-bet-slot-btn.active-target {
    border-color: var(--tp-gold);
    background: linear-gradient(145deg, rgba(212, 175, 55, 0.18), rgba(7, 12, 24, 0.95));
    box-shadow: 0 0 20px rgba(212, 175, 55, 0.35);
}

.tp-bet-slot-btn:disabled {
    opacity: 0.65;
    cursor: not-allowed;
}

.tp-bet-btn-a {
    border-left: 5px solid var(--tp-player-a);
}
.tp-bet-btn-b {
    border-left: 5px solid var(--tp-player-b);
}
.tp-bet-btn-tie {
    border-left: 5px solid var(--tp-tie);
}

.tp-bet-title {
    font-size: 0.95rem;
    font-weight: 800;
    letter-spacing: 0.5px;
    color: #ffffff;
}

.tp-bet-odds {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.85rem;
    font-weight: 800;
    padding: 2px 8px;
    border-radius: 20px;
}

/* Center Tie Zone Column */
.tp-tie-zone-col {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    min-width: 140px;
    gap: 8px;
    padding: 0 4px;
}

.tp-tie-box {
    background: radial-gradient(circle, rgba(5, 150, 105, 0.25) 0%, rgba(0, 0, 0, 0.6) 80%);
    border: 2px dashed rgba(5, 150, 105, 0.6);
    border-radius: 14px;
    padding: 10px 10px;
    width: 100%;
    text-align: center;
    cursor: pointer;
    transition: all 0.25s ease;
}

.tp-tie-box:hover:not(.locked) {
    border-color: #34d399;
    transform: scale(1.03);
    box-shadow: 0 0 25px rgba(5, 150, 105, 0.4);
}

.tp-tie-box.active-target {
    border-color: var(--tp-gold);
    border-style: solid;
    box-shadow: 0 0 25px rgba(212, 175, 55, 0.5);
}

/* Pair Plus Side Bet Cards */
.tp-pair-plus-card {
    background: rgba(0, 0, 0, 0.45);
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 10px;
    padding: 6px 10px;
    width: 100%;
    margin-top: 4px;
    cursor: pointer;
    transition: all 0.2s ease;
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.tp-pair-plus-card:hover:not(.locked) {
    border-color: var(--tp-gold);
    background: rgba(212, 175, 55, 0.08);
}

.tp-pair-plus-card.active-target {
    border-color: var(--tp-gold);
    background: rgba(212, 175, 55, 0.2);
}

/* Active Chips On Bet Slot */
.tp-chip-badge {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.75rem;
    font-weight: 700;
    background: var(--tp-gold);
    color: #0f172a;
    padding: 2px 7px;
    border-radius: 50px;
    display: inline-flex;
    align-items: center;
    gap: 3px;
    box-shadow: 0 3px 10px rgba(0, 0, 0, 0.4);
}

/* ====================================================
   CASINO CHIPS TRAY & BETTING CONTROLS
   ==================================================== */
.tp-controls-panel {
    background: linear-gradient(135deg, #0e1726 0%, #060a12 100%);
    border: 1px solid rgba(212, 175, 55, 0.25);
    border-radius: 18px;
    padding: 10px 16px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.7);
    margin-top: 10px;
}

/* 3D Casino Chips */
.tp-chips-tray {
    display: flex;
    align-items: center;
    gap: 8px;
    overflow-x: auto;
    padding: 3px 2px 6px;
}

.tp-casino-chip {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    font-family: 'JetBrains Mono', monospace;
    font-weight: 800;
    font-size: 0.76rem;
    cursor: pointer;
    position: relative;
    user-select: none;
    flex-shrink: 0;
    transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.2s ease;
    border: 3px dashed rgba(255, 255, 255, 0.35);
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.6), inset 0 2px 4px rgba(255, 255, 255, 0.3), inset 0 -2px 6px rgba(0, 0, 0, 0.6);
}

.tp-casino-chip:hover {
    transform: translateY(-4px) scale(1.05);
}

.tp-casino-chip.selected {
    transform: translateY(-6px) scale(1.1);
    box-shadow: 0 10px 25px rgba(212, 175, 55, 0.7), 0 0 15px var(--tp-gold-light);
    border-color: #ffffff;
}

/* Chip Color Themes */
.chip-10 { background: radial-gradient(circle, #e2e8f0 30%, #94a3b8 100%); color: #0f172a; }
.chip-50 { background: radial-gradient(circle, #f87171 30%, #b91c1c 100%); color: #ffffff; }
.chip-100 { background: radial-gradient(circle, #60a5fa 30%, #1d4ed8 100%); color: #ffffff; }
.chip-500 { background: radial-gradient(circle, #c084fc 30%, #7e22ce 100%); color: #ffffff; }
.chip-1000 { background: radial-gradient(circle, #34d399 30%, #047857 100%); color: #ffffff; }
.chip-5000 { background: radial-gradient(circle, #f59e0b 30%, #78350f 100%); color: #ffffff; border-color: var(--tp-gold-light); }

/* Action Bet Input & Submit */
.tp-amount-input {
    background: #090d16;
    border: 1px solid rgba(255, 255, 255, 0.15);
    color: #ffffff;
    font-family: 'JetBrains Mono', monospace;
    font-weight: 700;
    font-size: 1rem;
    border-radius: 10px;
    padding: 6px 10px;
}
.tp-amount-input:focus {
    background: #090d16;
    color: #ffffff;
    border-color: var(--tp-gold);
    box-shadow: 0 0 15px rgba(212, 175, 55, 0.3);
}

.btn-tp-place-bet {
    background: linear-gradient(135deg, var(--tp-gold) 0%, var(--tp-gold-dark) 100%);
    color: #0f172a;
    font-weight: 800;
    font-size: 1rem;
    letter-spacing: 0.5px;
    border: none;
    border-radius: 12px;
    padding: 8px 18px;
    box-shadow: 0 6px 20px rgba(212, 175, 55, 0.45);
    transition: all 0.25s ease;
    width: 100%;
    height: 42px;
}
.btn-tp-place-bet:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 10px 25px rgba(212, 175, 55, 0.65);
    color: #000000;
}
.btn-tp-place-bet:disabled {
    background: #334155;
    color: #94a3b8;
    box-shadow: none;
}

/* ====================================================
   ROADMAP & BEAD PLATE
   ==================================================== */
.tp-roadmap-card {
    background: rgba(10, 16, 28, 0.85);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 20px;
    padding: 14px 18px;
    margin-top: 16px;
}

.tp-beads-rail {
    display: flex;
    gap: 8px;
    overflow-x: auto;
    padding-bottom: 6px;
}

.tp-bead-circle {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 800;
    font-size: 0.85rem;
    font-family: 'JetBrains Mono', monospace;
    flex-shrink: 0;
    box-shadow: 0 3px 8px rgba(0, 0, 0, 0.5);
}

.tp-bead-a {
    background: linear-gradient(135deg, #3b82f6, #1d4ed8);
    color: #ffffff;
    border: 1px solid #93c5fd;
}
.tp-bead-b {
    background: linear-gradient(135deg, #ef4444, #b91c1c);
    color: #ffffff;
    border: 1px solid #fca5a5;
}
.tp-bead-tie {
    background: linear-gradient(135deg, #10b981, #047857);
    color: #ffffff;
    border: 1px solid #6ee7b7;
}

/* Percentage Bar */
.tp-win-ratio-bar {
    height: 8px;
    border-radius: 10px;
    overflow: hidden;
    display: flex;
    margin-top: 10px;
}

/* ====================================================
   BOTTOM TABS: MY BETS, HISTORY, RULES
   ==================================================== */
.tp-bottom-data-card {
    color: #94a3b8 !important;
}
.tp-nav-tabs .nav-link {
    color: #94a3b8 !important;
    border: none;
    border-bottom: 3px solid transparent;
    font-weight: 700;
    padding: 12px 18px;
    background: transparent !important;
    font-size: 0.95rem;
    transition: all 0.2s ease;
}
.tp-nav-tabs .nav-link:hover {
    color: #cbd5e1 !important;
}
.tp-nav-tabs .nav-link.active {
    color: var(--tp-gold-light) !important;
    border-bottom-color: var(--tp-gold) !important;
    background: transparent !important;
}

.tp-table {
    color: #94a3b8 !important;
    vertical-align: middle;
    font-size: 0.9rem;
}
.tp-table th {
    background: rgba(15, 23, 42, 0.7);
    color: #94a3b8 !important;
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    padding: 12px;
}
.tp-table td {
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
    padding: 12px;
    color: #94a3b8 !important;
}
.tp-bottom-data-card .text-white,
.tp-bottom-data-card .text-light,
.tp-bottom-data-card .text-white-50 {
    color: #94a3b8 !important;
}
.tp-bottom-data-card p {
    color: #94a3b8 !important;
}

/* Hand Rank Guide Cards */
.tp-rule-row {
    background: rgba(15, 23, 42, 0.6);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 14px;
    padding: 12px 16px;
    margin-bottom: 8px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    color: #94a3b8 !important;
}
/* ====================================================
   MOBILE RESPONSIVE SUITE (MAX 768px)
   Guarantees single screen fit with zero horizontal overflow
   ==================================================== */
@media (max-width: 768px) {
    .tp-arena-container {
        padding: 0 4px 75px !important;
        max-width: 100% !important;
        overflow-x: hidden !important;
    }
    .tp-topbar {
        padding: 4px 8px !important;
        border-radius: 10px !important;
        margin-bottom: 4px !important;
    }
    .tp-topbar .fs-5 {
        display: none !important;
    }
    .tp-round-pill {
        padding: 2px 8px !important;
        font-size: 0.72rem !important;
    }
    .wallet-pill {
        padding: 2px 8px !important;
        font-size: 0.75rem !important;
    }

    /* Compact Felt Table */
    .tp-felt-table {
        border: 2px solid #2e1a0d !important;
        outline: 1px solid var(--tp-gold) !important;
        border-radius: 12px !important;
        padding: 5px 4px !important;
        margin-top: 4px !important;
        box-shadow: none !important;
        width: 100% !important;
        overflow: hidden !important;
    }
    .tp-dealer-stage {
        flex-direction: row !important;
        justify-content: space-between !important;
        align-items: center !important;
        padding: 2px 4px !important;
        margin-bottom: 4px !important;
        gap: 6px !important;
        width: 100% !important;
    }
    .tp-shoe-box {
        display: none !important;
    }
    .tp-timer-wrap {
        width: 32px !important;
        height: 32px !important;
        margin: 0 !important;
        flex-shrink: 0 !important;
    }
    .tp-timer-svg {
        width: 32px !important;
        height: 32px !important;
    }
    .tp-timer-seconds {
        font-size: 0.95rem !important;
    }
    .tp-timer-label {
        display: none !important;
    }
    .tp-phase-banner {
        padding: 3px 8px !important;
        font-size: 0.68rem !important;
        border-radius: 20px !important;
        white-space: nowrap !important;
    }

    /* 2-Column Battle Arena (Minmax prevents grid blowout) */
    .tp-battle-arena {
        display: grid !important;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) !important;
        gap: 4px !important;
        width: 100% !important;
        align-items: stretch !important;
    }

    .tp-team-zone {
        min-width: 0 !important;
        width: 100% !important;
        padding: 5px 3px !important;
        border-radius: 10px !important;
        border-width: 1.5px !important;
        box-shadow: none !important;
    }

    .tp-zone-header {
        padding: 0 2px !important;
        margin-bottom: 3px !important;
        height: 20px !important;
        min-height: 20px !important;
        display: flex !important;
        justify-content: space-between !important;
        align-items: center !important;
        width: 100% !important;
    }
    .tp-zone-title {
        font-size: 0.74rem !important;
        gap: 3px !important;
        white-space: nowrap !important;
        flex-shrink: 0 !important;
    }
    .tp-rank-badge {
        font-size: 0.56rem !important;
        padding: 1px 4px !important;
        height: 18px !important;
        line-height: 16px !important;
        max-width: 68px !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
        white-space: nowrap !important;
    }

    .tp-cards-rack {
        gap: 2px !important;
        height: 56px !important;
        min-height: 56px !important;
        max-height: 56px !important;
        margin-bottom: 5px !important;
        justify-content: center !important;
    }
    .tp-card-3d {
        width: 36px !important;
        height: 54px !important;
        border-radius: 4px !important;
        flex-shrink: 0 !important;
    }
    .tp-card-face {
        border-radius: 4px !important;
        padding: 2px 2px !important;
        border-width: 1px !important;
    }
    .tp-card-corner-top, .tp-card-corner-bottom {
        font-size: 0.55rem !important;
        line-height: 1 !important;
    }
    .tp-card-suit-center {
        font-size: 0.88rem !important;
    }
    .tp-card-back-icon {
        font-size: 0.75rem !important;
    }

    .tp-bet-slot-btn {
        padding: 4px 5px !important;
        border-radius: 8px !important;
        margin-bottom: 3px !important;
        width: 100% !important;
    }
    .tp-bet-title {
        font-size: 0.74rem !important;
    }
    .tp-bet-odds {
        font-size: 0.68rem !important;
        padding: 1px 4px !important;
        border-radius: 5px !important;
    }
    .tp-chip-badge {
        font-size: 0.62rem !important;
        padding: 1px 4px !important;
    }

    .tp-pair-plus-card {
        padding: 3px 4px !important;
        margin-top: 2px !important;
        border-radius: 6px !important;
        font-size: 0.66rem !important;
        width: 100% !important;
    }
    .tp-pair-plus-card .text-white-50 {
        display: none !important;
    }
    .tp-pair-plus-card .badge {
        font-size: 0.58rem !important;
        padding: 1px 3px !important;
    }

    /* Horizontal Slim TIE Bar */
    .tp-tie-zone-col {
        grid-column: 1 / -1 !important;
        min-width: 0 !important;
        width: 100% !important;
        order: 2 !important;
        padding: 0 !important;
        margin-top: 2px !important;
        gap: 0 !important;
    }
    .tp-tie-zone-col .badge.bg-dark {
        display: none !important;
    }
    .tp-tie-box {
        display: flex !important;
        flex-direction: row !important;
        align-items: center !important;
        justify-content: space-between !important;
        padding: 3px 8px !important;
        border-radius: 8px !important;
        width: 100% !important;
    }
    .tp-tie-box > div:first-child {
        display: none !important;
    }
    .tp-tie-box .fs-6 {
        font-size: 0.78rem !important;
        margin: 0 !important;
    }
    .tp-tie-box #oddsTie {
        margin: 0 !important;
        padding: 1px 6px !important;
        font-size: 0.72rem !important;
    }
    .tp-tie-box .text-white-50 {
        display: none !important;
    }
    .tp-tie-box .mt-2 {
        margin: 0 !important;
    }

    /* Controls Panel */
    .tp-controls-panel {
        padding: 6px 8px !important;
        border-radius: 12px !important;
        margin-top: 5px !important;
        width: 100% !important;
    }
    .tp-chips-tray {
        display: flex !important;
        justify-content: space-between !important;
        gap: 4px !important;
        padding: 2px 0 3px !important;
        overflow-x: visible !important;
        width: 100% !important;
    }
    .tp-casino-chip {
        width: 36px !important;
        height: 36px !important;
        font-size: 0.68rem !important;
        border-width: 2px !important;
        flex: 1 1 0 !important;
        max-width: 48px !important;
    }
    .tp-casino-chip.selected {
        transform: translateY(-2px) scale(1.05) !important;
    }
    .tp-amount-input {
        padding: 3px 6px !important;
        font-size: 0.88rem !important;
        height: 34px !important;
    }
    .btn-tp-place-bet {
        height: 40px !important;
        font-size: 0.92rem !important;
        border-radius: 10px !important;
        padding: 5px 12px !important;
        margin-top: 3px !important;
    }
}`;
