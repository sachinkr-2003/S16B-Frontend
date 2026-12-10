export const ANDAR_BAHAR_CSS = `/* Luxury Casino Theme */
:root {
    --casino-felt: #0b3c29;
    --casino-felt-dark: #062418;
    --gold-primary: #d4af37;
    --gold-light: #f6e27a;
    --andar-red: #ef4444;
    --andar-red-glow: rgba(239, 68, 68, 0.45);
    --bahar-blue: #3b82f6;
    --bahar-blue-glow: rgba(59, 130, 246, 0.45);
}

body {
    background-color: #050b14;
    color: #f8fafc;
}

.casino-container {
    max-width: 1140px;
    margin: 0 auto;
}

/* Top Bar Header */
.casino-header-bar {
    background: linear-gradient(135deg, #0d1a2d 0%, #070e1c 100%);
    border: 1px solid rgba(212, 175, 55, 0.25);
    border-radius: 20px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
}

/* Green Felt Gaming Table */
.casino-table {
    background: radial-gradient(circle at 50% 35%, #135338 0%, var(--casino-felt) 60%, var(--casino-felt-dark) 100%);
    border: 5px solid #3d2314;
    outline: 2px solid var(--gold-primary);
    border-radius: 24px;
    box-shadow: 0 15px 45px rgba(0, 0, 0, 0.7), inset 0 0 60px rgba(0, 0, 0, 0.6);
    position: relative;
    overflow: hidden;
}

.casino-table::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0; bottom: 0;
    background: radial-gradient(ellipse at center, rgba(255, 255, 255, 0.04) 0%, transparent 70%);
    pointer-events: none;
}

/* Playing Card Graphics */
.playing-card {
    width: 46px;
    height: 66px;
    background: #ffffff;
    border-radius: 6px;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.45);
    display: inline-flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 3px 4px;
    position: relative;
    user-select: none;
    transition: transform 0.25s ease, box-shadow 0.25s ease;
    border: 1px solid #cbd5e1;
}

.playing-card.card-red {
    color: #dc2626;
}
.playing-card.card-black {
    color: #0f172a;
}

.card-corner-top, .card-corner-bottom {
    line-height: 1;
    font-weight: 800;
    font-family: 'Courier New', Courier, monospace;
    font-size: 0.85rem;
    display: flex;
    flex-direction: column;
    align-items: center;
}
.card-corner-bottom {
    transform: rotate(180deg);
}
.card-center-suit {
    font-size: 1.4rem;
    line-height: 1;
    text-align: center;
}

.playing-card.highlight-winner {
    transform: scale(1.1);
    border: 3px solid var(--gold-light);
    box-shadow: 0 0 24px var(--gold-light), 0 0 40px rgba(245, 158, 11, 0.6);
    animation: cardPulse 1s infinite alternate;
    z-index: 10;
}

@keyframes cardPulse {
    from { transform: scale(1.08); }
    to { transform: scale(1.15); }
}

/* Joker Spotlight Display */
.joker-spotlight {
    background: rgba(0, 0, 0, 0.45);
    border: 2px dashed rgba(212, 175, 55, 0.6);
    border-radius: 14px;
    padding: 6px 16px;
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.4);
}

.joker-card-lg {
    width: 58px;
    height: 82px;
    border-radius: 8px;
    border: 2px solid var(--gold-primary);
    box-shadow: 0 6px 20px rgba(0,0,0,0.5), 0 0 16px rgba(212, 175, 55, 0.4);
}
.joker-card-lg .card-corner-top, .joker-card-lg .card-corner-bottom {
    font-size: 0.8rem;
}
.joker-card-lg .card-center-suit {
    font-size: 1.4rem;
}

/* Andar & Bahar Betting Boxes */
.bet-box {
    background: rgba(10, 20, 32, 0.75);
    backdrop-filter: blur(8px);
    border-radius: 16px;
    padding: 10px 12px;
    text-align: center;
    cursor: pointer;
    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    position: relative;
    overflow: hidden;
}

.bet-box-andar {
    border: 2px solid var(--andar-red);
    box-shadow: 0 8px 24px rgba(239, 68, 68, 0.2);
}
.bet-box-andar:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 32px var(--andar-red-glow);
    background: rgba(239, 68, 68, 0.15);
}
.bet-box-andar.selected {
    border-width: 3px;
    background: linear-gradient(180deg, rgba(239, 68, 68, 0.35) 0%, rgba(185, 28, 28, 0.45) 100%);
    box-shadow: 0 0 30px var(--andar-red-glow);
}

.bet-box-bahar {
    border: 2px solid var(--bahar-blue);
    box-shadow: 0 8px 24px rgba(59, 130, 246, 0.2);
}
.bet-box-bahar:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 32px var(--bahar-blue-glow);
    background: rgba(59, 130, 246, 0.15);
}
.bet-box-bahar.selected {
    border-width: 3px;
    background: linear-gradient(180deg, rgba(59, 130, 246, 0.35) 0%, rgba(29, 78, 216, 0.45) 100%);
    box-shadow: 0 0 30px var(--bahar-blue-glow);
}

.bet-box-title {
    font-size: 1.45rem;
    font-weight: 900;
    letter-spacing: 1.5px;
    text-transform: uppercase;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
}
.bet-box-title .hindi {
    font-size: 1.05rem;
    opacity: 0.85;
}
.bet-box-multiplier {
    font-size: 0.85rem;
    font-weight: 800;
    padding: 4px 12px;
    border-radius: 50px;
    display: inline-block;
    margin-top: 6px;
}

/* Cards Tray Rail */
.cards-rail-wrap {
    min-height: 64px;
    background: rgba(0, 0, 0, 0.35);
    border-radius: 10px;
    padding: 4px 6px;
    display: flex;
    align-items: center;
    gap: 6px;
    overflow-x: auto;
    scrollbar-width: thin;
    scrollbar-color: var(--gold-primary) rgba(0,0,0,0.5);
}
.cards-rail-wrap::-webkit-scrollbar {
    height: 6px;
}
.cards-rail-wrap::-webkit-scrollbar-thumb {
    background: var(--gold-primary);
    border-radius: 10px;
}

/* Chip Rack Selector */
.chip-rack-btn {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    font-weight: 800;
    font-size: 0.78rem;
    cursor: pointer;
    border: 2px dashed rgba(255, 255, 255, 0.6);
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.5), inset 0 0 8px rgba(0, 0, 0, 0.4);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.2s;
    user-select: none;
    color: #ffffff;
}
.chip-rack-btn:hover {
    transform: translateY(-4px) scale(1.08);
}
.chip-rack-btn.active {
    transform: translateY(-6px) scale(1.15);
    border-style: solid;
    border-color: #ffffff;
    box-shadow: 0 0 20px var(--gold-light), 0 8px 18px rgba(0, 0, 0, 0.6);
}

.chip-10 { background: radial-gradient(circle, #3b82f6 30%, #1d4ed8 100%); }
.chip-50 { background: radial-gradient(circle, #10b981 30%, #047857 100%); }
.chip-100 { background: radial-gradient(circle, #ef4444 30%, #b91c1c 100%); }
.chip-500 { background: radial-gradient(circle, #8b5cf6 30%, #6d28d9 100%); }
.chip-1000 { background: radial-gradient(circle, #f59e0b 30%, #b45309 100%); color: #000; }
.chip-5000 { background: radial-gradient(circle, #ec4899 30%, #be185d 100%); }

/* Side Bets Range Cards */
.side-bet-card {
    background: rgba(15, 23, 42, 0.8);
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 14px;
    padding: 8px 4px;
    text-align: center;
    cursor: pointer;
    transition: all 0.2s;
}
.side-bet-card:hover {
    border-color: var(--gold-primary);
    background: rgba(212, 175, 55, 0.1);
    transform: translateY(-2px);
}
.side-bet-card.selected {
    border-color: var(--gold-light);
    background: rgba(212, 175, 55, 0.25);
    box-shadow: 0 0 16px rgba(246, 226, 122, 0.3);
}

/* History Road Circles */
.road-circle {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-weight: 800;
    font-size: 0.85rem;
    box-shadow: 0 2px 8px rgba(0,0,0,0.4);
}
.road-circle-andar {
    background: linear-gradient(135deg, #ef4444 0%, #b91c1c 100%);
    color: #ffffff;
    border: 2px solid #fca5a5;
}
.road-circle-bahar {
    background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
    color: #ffffff;
    border: 2px solid #93c5fd;
}

/* Dealing Animated Overlay Banner */
.dealing-banner {
    position: absolute;
    top: 14px;
    left: 50%;
    transform: translateX(-50%);
    background: rgba(0, 0, 0, 0.88);
    border: 1px solid var(--gold-primary);
    padding: 6px 20px;
    border-radius: 50px;
    font-size: 0.85rem;
    font-weight: 800;
    color: var(--gold-light);
    z-index: 20;
    letter-spacing: 1px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.6);
    display: flex;
    align-items: center;
    gap: 8px;
}

/* Tabs Styling */
.nav-andar-tabs .nav-link {
    color: #94a3b8;
    background: transparent;
    border: 1px solid transparent;
    transition: all 0.2s;
    font-weight: 700;
}
.nav-andar-tabs .nav-link:hover {
    color: #ffffff;
    background: rgba(255, 255, 255, 0.05);
}
.nav-andar-tabs .nav-link.active {
    color: #ffffff;
    background: #0284c7;
    border-color: #0284c7;
    box-shadow: 0 4px 12px rgba(2, 132, 199, 0.4);
}

/* Mini Playing Card for History */
.mini-card {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 2px 8px;
    border-radius: 4px;
    font-weight: 800;
    font-family: 'Courier New', Courier, monospace;
    font-size: 0.85rem;
    background: #ffffff;
    box-shadow: 0 1px 4px rgba(0,0,0,0.3);
    border: 1px solid #cbd5e1;
}
.mini-card.mini-red { color: #dc2626; }
.mini-card.mini-black { color: #0f172a; }

/* Summary Metric Card */
.metric-card {
    background: rgba(15, 23, 42, 0.65);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 12px;
    padding: 12px;
    text-align: center;
}

@media (max-width: 768px) {
    .casino-container { padding: 4px 2px 40px !important; }
    .casino-header-bar { padding: 6px 10px !important; margin-bottom: 6px !important; border-radius: 12px !important; }
    .casino-table { padding: 8px 6px !important; border-radius: 14px !important; margin-bottom: 6px !important; }
    .joker-spotlight { padding: 6px 10px !important; border-radius: 12px !important; }
    .joker-card-lg { width: 50px !important; height: 72px !important; border-radius: 6px !important; }
    .joker-card-lg .card-corner-top, .joker-card-lg .card-corner-bottom { font-size: 0.72rem !important; }
    .joker-card-lg .card-center-suit { font-size: 1.25rem !important; }
    .bet-box { padding: 8px 6px !important; border-radius: 12px !important; }
    .bet-box-title { font-size: 0.92rem !important; }
    .bet-box-multiplier { font-size: 0.72rem !important; padding: 2px 6px !important; }
    .cards-rail-wrap { min-height: 52px !important; height: 52px !important; padding: 2px !important; }
    .chip-deck { padding: 6px 0 !important; gap: 4px !important; }
    .chip-coin { width: 40px !important; height: 40px !important; font-size: 0.72rem !important; }
    .btn-place-bet { height: 46px !important; font-size: 1rem !important; border-radius: 12px !important; }
}`;
