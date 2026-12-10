export const CRICKET_MATCH_CSS = `.match-arena-wrapper {
    color: #f1f5f9;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
}

/* 2D Digital Pitch & Live Scoreboard Arena */
.arena-hero-banner {
    background: radial-gradient(circle at 50% 0%, rgba(16, 185, 129, 0.18), transparent 75%),
                linear-gradient(135deg, #060e17 0%, #0c1a29 50%, #050d18 100%);
    border: 1px solid rgba(16, 185, 129, 0.35);
    border-radius: 20px;
    padding: 22px;
    box-shadow: 0 16px 40px rgba(0, 0, 0, 0.6);
    position: relative;
    overflow: hidden;
}

/* 2D Cricket Pitch Field Graphic */
.pitch-visual-box {
    background: radial-gradient(ellipse at center, #1b4332 0%, #081c15 80%);
    border: 1px solid rgba(74, 222, 128, 0.3);
    border-radius: 16px;
    padding: 16px;
    position: relative;
    overflow: hidden;
    min-height: 140px;
    box-shadow: inset 0 0 30px rgba(0, 0, 0, 0.6);
}

.pitch-strip {
    position: absolute;
    top: 20px;
    bottom: 20px;
    left: 50%;
    transform: translateX(-50%);
    width: 65px;
    background: linear-gradient(180deg, #d4a373 0%, #faedcd 50%, #d4a373 100%);
    border-radius: 4px;
    opacity: 0.85;
    box-shadow: 0 0 15px rgba(212, 163, 115, 0.4);
}

.crease-line {
    position: absolute;
    left: 0;
    right: 0;
    height: 2px;
    background: #ffffff;
    opacity: 0.9;
}

.crease-top { top: 12px; }
.crease-bottom { bottom: 12px; }

/* Animated Ball in Flight */
.live-ball-dot {
    position: absolute;
    width: 12px;
    height: 12px;
    background: #ef4444;
    border: 2px solid #ffffff;
    border-radius: 50%;
    left: 50%;
    transform: translateX(-50%);
    box-shadow: 0 0 12px #ef4444;
    transition: all 0.5s ease-out;
}

.ball-at-bowler { top: 22px; }
.ball-at-batsman { bottom: 22px; transform: translateX(-50%) scale(1.3); }

/* Live Status Radar */
.radar-pulse-dot {
    display: inline-block;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background-color: #22c55e;
    box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.7);
    animation: radarPulse 1.8s infinite;
}

@keyframes radarPulse {
    0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.7); }
    70% { transform: scale(1.3); box-shadow: 0 0 0 8px rgba(34, 197, 94, 0); }
    100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(34, 197, 94, 0); }
}

/* Scoreboard Stats Cards */
.stats-card-box {
    background: rgba(15, 23, 42, 0.75);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 14px;
    padding: 12px 16px;
}

/* Ball Badges */
.ball-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border-radius: 50%;
    font-size: 0.78rem;
    font-weight: 800;
    font-family: monospace;
}

.ball-dot { background: #334155; color: #94a3b8; }
.ball-run { background: #1e293b; color: #f8fafc; border: 1px solid #475569; }
.ball-four { background: #16a34a; color: #ffffff; box-shadow: 0 2px 8px rgba(22, 163, 74, 0.5); }
.ball-six { background: #9333ea; color: #ffffff; box-shadow: 0 2px 8px rgba(147, 51, 234, 0.5); }
.ball-wicket { background: #dc2626; color: #ffffff; animation: pulseWicket 1s infinite alternate; }

@keyframes pulseWicket {
    from { transform: scale(1); }
    to { transform: scale(1.15); box-shadow: 0 0 10px #dc2626; }
}

/* Market Cards */
.market-box {
    background: #0f172a;
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 16px;
    overflow: hidden;
    margin-bottom: 20px;
    position: relative;
    transition: border-color 0.2s ease;
}

.market-box:hover {
    border-color: rgba(34, 197, 94, 0.3);
}

.market-header {
    background: rgba(255, 255, 255, 0.03);
    padding: 12px 18px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.market-suspended-overlay {
    position: absolute;
    top: 0; left: 0; right: 0; bottom: 0;
    background: rgba(15, 23, 42, 0.85);
    backdrop-filter: blur(2px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 5;
    border-radius: 16px;
}

.runner-row {
    padding: 12px 18px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.04);
    display: flex;
    align-items: center;
    justify-content: space-between;
    transition: background 0.15s ease;
}

.runner-row:hover {
    background: rgba(255, 255, 255, 0.02);
}

/* Odds Back / Lay Buttons */
.odds-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-width: 72px;
    height: 50px;
    border-radius: 8px;
    border: none;
    cursor: pointer;
    transition: transform 0.12s ease, background 0.15s ease, box-shadow 0.15s ease;
    padding: 4px 8px;
}

.odds-btn:active {
    transform: scale(0.95);
}

.odds-btn.btn-back {
    background: #72bbef;
    color: #0f172a;
}

.odds-btn.btn-back:hover {
    background: #50a8e8;
}

.odds-btn.btn-lay {
    background: #faa9ba;
    color: #0f172a;
}

.odds-btn.btn-lay:hover {
    background: #f78da4;
}

.odds-val {
    font-size: 1rem;
    font-weight: 800;
    line-height: 1.1;
}

.odds-vol {
    font-size: 0.68rem;
    font-weight: 600;
    opacity: 0.75;
}

/* Odds Flashing Animations */
.odds-flash-up {
    animation: flashGreen 1s ease-in-out;
}

.odds-flash-down {
    animation: flashRed 1s ease-in-out;
}

@keyframes flashGreen {
    0% { box-shadow: 0 0 14px #22c55e; transform: scale(1.05); }
    100% { box-shadow: none; transform: scale(1); }
}

@keyframes flashRed {
    0% { box-shadow: 0 0 14px #ef4444; transform: scale(1.05); }
    100% { box-shadow: none; transform: scale(1); }
}

/* Market Category Navigation */
.market-nav-pill {
    color: #94a3b8;
    background: #0f172a;
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 30px;
    padding: 8px 18px;
    font-weight: 700;
    font-size: 0.85rem;
    cursor: pointer;
    transition: all 0.15s ease;
}

.market-nav-pill:hover, .market-nav-pill.active {
    color: #ffffff;
    background: #16a34a;
    border-color: #22c55e;
    box-shadow: 0 4px 14px rgba(22, 163, 74, 0.35);
}

/* Sticky Sidebar Bet Slip (Desktop) */
.sticky-bet-slip {
    position: sticky;
    top: 85px;
    background: #1e293b;
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 18px;
    padding: 20px;
    box-shadow: 0 20px 45px rgba(0, 0, 0, 0.5);
}

.bet-chip-btn {
    background: #334155;
    color: #f8fafc;
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 8px;
    padding: 6px 10px;
    font-size: 0.8rem;
    font-weight: 700;
    transition: all 0.15s ease;
}

.bet-chip-btn:hover {
    background: #475569;
    color: #ffffff;
}

/* Mobile Floating Drawer (Bottom Sheet) */
@media (max-width: 991.98px) {
    .sticky-bet-slip {
        position: fixed;
        top: auto;
        bottom: 0;
        left: 0;
        right: 0;
        z-index: 1050;
        border-radius: 24px 24px 0 0;
        box-shadow: 0 -10px 30px rgba(0, 0, 0, 0.7);
        max-height: 85vh;
        overflow-y: auto;
        transform: translateY(105%);
        transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .sticky-bet-slip.is-open {
        transform: translateY(0);
    }

    .mobile-drawer-backdrop {
        position: fixed;
        top: 0; left: 0; right: 0; bottom: 0;
        background: rgba(0, 0, 0, 0.65);
        z-index: 1040;
        display: none;
    }

    .mobile-drawer-backdrop.is-open {
        display: block;
    }
}`;
