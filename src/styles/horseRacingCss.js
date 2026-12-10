export const HORSE_RACING_CSS = `/* ----------------------------------------------------
   CHAMPION HORSE RACING DERBY SUITE
   Emerald Turf, Mahogany Wood Rails, Gold Accents
   ---------------------------------------------------- */
:root {
    --hr-bg: #050d08;
    --hr-card-bg: rgba(9, 23, 15, 0.92);
    --hr-turf-dark: #072213;
    --hr-turf-mid: #0d381f;
    --hr-turf-light: #155e34;
    --hr-gold: #f59e0b;
    --hr-gold-glow: rgba(245, 158, 11, 0.45);
    --hr-border: rgba(245, 158, 11, 0.22);
}

html {
    background-color: #050d08;
    scroll-behavior: smooth;
}

body {
    background-color: #050d08 !important;
    background: radial-gradient(circle at 50% 0%, #0d2b1a 0%, #050d08 100%) fixed !important;
    background-attachment: fixed !important;
    color: #f8fafc;
    font-family: 'Plus Jakarta Sans', sans-serif;
    display: block !important;
    min-height: 100vh;
    overflow-x: clip !important;
    margin: 0;
    padding: 0;
}

/* Seamless Sticky Header on Derby Turf */
.site-header {
    position: sticky !important;
    top: 0 !important;
    left: 0 !important;
    right: 0 !important;
    z-index: 1020 !important;
    background: rgba(5, 13, 8, 0.94) !important;
    backdrop-filter: blur(14px) !important;
    border-bottom: 1px solid var(--hr-border) !important;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.6) !important;
}
.site-header .brand-title .brand-vijay { color: #38bdf8 !important; }
.site-header .brand-title .brand-bhagya { color: #f59e0b !important; }
.site-header .brand-tagline { color: rgba(255, 255, 255, 0.45) !important; }
.site-header .nav-link-custom { color: #f1f5f9 !important; }
.site-header .nav-link-custom:hover { color: #f59e0b !important; }
.site-header .btn-login-nav {
    color: #f8fafc !important;
    border-color: rgba(255, 255, 255, 0.25) !important;
}
.site-header .btn-login-nav:hover {
    background: rgba(255, 255, 255, 0.1) !important;
    color: #ffffff !important;
}
.site-header .user-dropdown-btn {
    background: rgba(255, 255, 255, 0.08) !important;
    border-color: rgba(255, 255, 255, 0.15) !important;
    color: #f8fafc !important;
}

.derby-container {
    max-width: 1360px;
    margin: 0 auto;
}

/* Glass Panels */
.derby-card {
    background: var(--hr-card-bg);
    border: 1px solid var(--hr-border);
    border-radius: 20px;
    backdrop-filter: blur(14px);
    box-shadow: 0 12px 35px rgba(0, 0, 0, 0.6);
}

/* Track Viewport Frame */
.track-viewport-card {
    position: relative;
    background: #06150c;
    border: 3px solid #3b220e;
    outline: 1.5px solid var(--hr-gold);
    border-radius: 20px;
    box-shadow: 0 15px 40px rgba(0, 0, 0, 0.8), inset 0 0 25px rgba(0, 0, 0, 0.8);
    overflow: hidden;
}

#raceCanvas {
    display: block;
    width: 100%;
    height: auto;
    border-radius: 16px;
}

/* Live Marquee Ticker */
.marquee-wrapper {
    background: rgba(0, 0, 0, 0.45);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 50px;
    overflow: hidden;
    white-space: nowrap;
}
.marquee-inner {
    display: inline-flex;
    animation: marqueeScroll 25s linear infinite;
}
@keyframes marqueeScroll {
    from { transform: translateX(0%); }
    to { transform: translateX(-50%); }
}

/* Runner Betting Cards */
.runner-card {
    background: linear-gradient(145deg, rgba(16, 37, 26, 0.85) 0%, rgba(9, 21, 15, 0.95) 100%);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 14px;
    padding: 8px 10px;
    transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
    position: relative;
}
.runner-card:hover {
    transform: translateY(-3px);
    border-color: var(--hr-gold);
    box-shadow: 0 8px 24px rgba(245, 158, 11, 0.25);
}
.runner-card.selected-runner {
    border-color: var(--hr-gold);
    box-shadow: 0 0 20px var(--hr-gold-glow);
}

.silk-pill {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 900;
    font-size: 1rem;
    box-shadow: 0 4px 10px rgba(0,0,0,0.5);
}

/* Bet Buttons */
.bet-spot-btn {
    background: rgba(13, 27, 20, 0.7);
    border: 1.5px solid rgba(255, 255, 255, 0.15);
    border-radius: 10px;
    padding: 8px 4px;
    text-align: center;
    cursor: pointer;
    transition: all 0.15s ease;
    position: relative;
    flex: 1;
    min-width: 0;
}
.bet-spot-btn:hover {
    transform: scale(1.04);
    border-color: var(--hr-gold);
    box-shadow: 0 0 12px var(--hr-gold-glow);
}
.bet-spot-btn.has-bet {
    border-color: #f59e0b;
    background: rgba(245, 158, 11, 0.18);
    box-shadow: 0 0 15px rgba(245, 158, 11, 0.4);
}

/* Chip Floating Badge on Spot */
.chip-badge {
    position: absolute;
    width: 26px;
    height: 26px;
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
    box-shadow: 0 3px 8px rgba(0, 0, 0, 0.8);
    top: -10px;
    right: -6px;
    pointer-events: none;
    z-index: 10;
    animation: chipBounce 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}
@keyframes chipBounce {
    from { transform: scale(0.3); opacity: 0; }
    to { transform: scale(1); opacity: 1; }
}

/* Casino Chips Selector */
.chip-tray {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    flex-wrap: wrap;
}
.casino-chip {
    width: 52px;
    height: 52px;
    border-radius: 50%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    font-family: 'JetBrains Mono', monospace;
    font-weight: 900;
    font-size: 0.78rem;
    cursor: pointer;
    position: relative;
    box-shadow: 0 6px 14px rgba(0, 0, 0, 0.7);
    transition: all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
    border: 3px dashed rgba(255, 255, 255, 0.6);
    user-select: none;
}
.casino-chip:hover { transform: translateY(-5px) scale(1.1); }
.casino-chip.active {
    transform: translateY(-8px) scale(1.15);
    box-shadow: 0 10px 25px rgba(245, 158, 11, 0.8), 0 0 0 3px #f59e0b;
}

.chip-10 { background: radial-gradient(circle, #38bdf8 0%, #0284c7 100%); color: #fff; }
.chip-50 { background: radial-gradient(circle, #fb923c 0%, #c2410c 100%); color: #fff; }
.chip-100 { background: radial-gradient(circle, #f87171 0%, #b91c1c 100%); color: #fff; }
.chip-500 { background: radial-gradient(circle, #c084fc 0%, #7e22ce 100%); color: #fff; }
.chip-1000 { background: radial-gradient(circle, #fde047 0%, #ca8a04 100%); color: #000; }
.chip-5000 { background: radial-gradient(circle, #334155 0%, #0f172a 100%); color: #f8fafc; border-color: #f59e0b; }

/* Winner Podium Overlay */
.podium-modal-overlay {
    display: none;
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(3, 10, 6, 0.92);
    z-index: 50;
    align-items: center;
    justify-content: center;
    backdrop-filter: blur(8px);
    animation: fadeIn 0.3s ease;
}
.podium-modal-overlay.show {
    display: flex;
}
@keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
}

.podium-box {
    background: linear-gradient(180deg, #122f1f 0%, #08170e 100%);
    border: 2px solid var(--hr-gold);
    border-radius: 24px;
    padding: 28px;
    text-align: center;
    box-shadow: 0 20px 60px rgba(0,0,0,0.9), 0 0 40px var(--hr-gold-glow);
    max-width: 520px;
    width: 90%;
    animation: zoomPodium 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}
@keyframes zoomPodium {
    from { transform: scale(0.6); opacity: 0; }
    to { transform: scale(1); opacity: 1; }
}

/* Tabs Styling */
.derby-tab-btn {
    background: transparent;
    border: none;
    color: rgba(255, 255, 255, 0.6);
    font-weight: 700;
    padding: 10px 18px;
    border-bottom: 2px solid transparent;
    transition: all 0.2s;
}
.derby-tab-btn.active {
    color: #f59e0b;
    border-bottom-color: #f59e0b;
}

@media (max-width: 768px) {
    /* â”€â”€ MOBILE RESPONSIVE (â‰¤ 768px) â”€â”€ */
    .derby-container { padding: 4px 2px 130px !important; }
    .derby-card { padding: 8px 10px !important; margin-bottom: 6px !important; border-radius: 12px !important; }
    .marquee-wrapper { margin-bottom: 6px !important; padding: 4px !important; }
    .track-viewport-card { margin-bottom: 6px !important; border-radius: 12px !important; }

    /* Top Header â€” stack brand + right into column on xs */
    .derby-top-header {
        flex-direction: column !important;
        align-items: flex-start !important;
        gap: 8px !important;
    }
    .derby-top-header .header-brand h1 { font-size: 1rem !important; }
    .derby-top-header .header-brand small { font-size: 0.68rem !important; }
    .derby-top-header .header-brand .brand-icon {
        width: 36px !important; height: 36px !important; font-size: 1.1rem !important;
    }
    .derby-top-header .header-right {
        width: 100% !important;
        gap: 6px !important;
        justify-content: space-between !important;
    }
    .derby-top-header .header-right .wallet-info {
        border-left: none !important;
        padding-left: 0 !important;
        border-top: 1px solid rgba(255,255,255,0.1) !important;
        padding-top: 4px !important;
    }
    #roundIdBadge { font-size: 0.65rem !important; padding: 2px 5px !important; }
    #roundTimerBadge { font-size: 0.8rem !important; padding: 3px 8px !important; }

    /* Runner cards */
    .runner-card { padding: 8px !important; margin-bottom: 6px !important; border-radius: 12px !important; }
    .silk-pill { width: 26px !important; height: 26px !important; font-size: 0.85rem !important; }
    .bet-spot-btn { padding: 4px 2px !important; font-size: 0.72rem !important; }

    /* Sticky footer */
    .mobile-sticky-footer {
        position: fixed !important;
        bottom: 0 !important;
        left: 0 !important;
        right: 0 !important;
        background: rgba(5, 13, 8, 0.98) !important;
        border-top: 1px solid var(--hr-border) !important;
        padding: 8px 10px !important;
        z-index: 100 !important;
        box-shadow: 0 -8px 25px rgba(0, 0, 0, 0.7) !important;
        border-radius: 0 !important;
    }
    .mobile-sticky-footer .chip-tray { gap: 5px !important; }
    .mobile-sticky-footer .chip-tray .casino-chip {
        width: 38px !important; height: 38px !important; font-size: 0.68rem !important;
    }

    body { padding-bottom: 130px !important; }
}`;
