export const LOBBY_CSS = `/* ========================================================
   S16B FULL DARK GAMING ARENA THEME (LOBBY VIEWPORT)
   ======================================================== */
body {
    background:
        radial-gradient(circle at 12% 0%, rgba(225, 29, 72, 0.14), transparent 36%),
        radial-gradient(circle at 88% 8%, rgba(56, 189, 248, 0.13), transparent 38%),
        radial-gradient(circle at 50% 60%, rgba(139, 92, 246, 0.08), transparent 50%),
        #050814 !important;
    color: #e2e8f0;
}

/* Transform top header into sleek dark game HUD bar on Lobby */
.site-header {
    background: rgba(8, 13, 28, 0.94) !important;
    backdrop-filter: blur(14px);
    border-bottom: 1px solid rgba(56, 189, 248, 0.18);
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.5) !important;
}
.header-top-row {
    background: transparent !important;
    border-bottom: 1px solid rgba(255, 255, 255, 0.07) !important;
}
.brand-title .brand-vijay {
    color: #ffffff !important;
}
.brand-title .brand-bhagya {
    color: #38bdf8 !important;
    text-shadow: 0 0 12px rgba(56, 189, 248, 0.5);
}
.brand-tagline {
    color: #64748b !important;
}
.top-nav-link {
    color: #cbd5e1 !important;
}
.top-nav-link i {
    color: #64748b !important;
}
.top-nav-link:hover {
    background: rgba(56, 189, 248, 0.12) !important;
    color: #38bdf8 !important;
}
.top-nav-link:hover i,
.top-nav-link.active i {
    color: #38bdf8 !important;
}
.top-nav-link.active {
    background: rgba(56, 189, 248, 0.16) !important;
    color: #38bdf8 !important;
    border: 1px solid rgba(56, 189, 248, 0.25);
}
.btn-mobile-profile-trigger {
    background: rgba(15, 23, 42, 0.9) !important;
    border-color: rgba(56, 189, 248, 0.28) !important;
    color: #f8fafc !important;
}
.user-name-mobile {
    color: #f8fafc !important;
}

/* ========================================================
   GAME CONSOLE HERO STAGE (INTERACTIVE ARENA COCKPIT)
   ======================================================== */
.game-console-hero {
    background:
        radial-gradient(circle at 80% 20%, rgba(225, 29, 72, 0.16), transparent 42%),
        radial-gradient(circle at 20% 80%, rgba(56, 189, 248, 0.14), transparent 45%),
        linear-gradient(145deg, #090e1d 0%, #0b1328 55%, #070b17 100%);
    border: 1px solid rgba(56, 189, 248, 0.22);
    border-radius: 20px;
    padding: 10px;
    position: relative;
    overflow: hidden;
    box-shadow:
        0 20px 60px rgba(0, 0, 0, 0.7),
        0 0 40px rgba(2, 132, 199, 0.08),
        inset 0 1px 0 rgba(255, 255, 255, 0.12);
}
.game-console-hero::before {
    content: '';
    position: absolute;
    inset: 0;
    background-image:
        linear-gradient(rgba(56, 189, 248, 0.035) 1px, transparent 1px),
        linear-gradient(90deg, rgba(56, 189, 248, 0.035) 1px, transparent 1px);
    background-size: 30px 30px;
    pointer-events: none;
}

/* Left Live Game Stage Box */
.arena-stage-shell {
    background: rgba(5, 9, 20, 0.88);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 20px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    height: 100%;
    position: relative;
    z-index: 2;
    box-shadow: inset 0 0 30px rgba(0, 0, 0, 0.6);
}

.arena-hud-topbar {
    background: rgba(15, 23, 42, 0.85);
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    padding: 7px 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 10px;
}

.hud-brand-pill {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: rgba(16, 185, 129, 0.12);
    border: 1px solid rgba(16, 185, 129, 0.35);
    color: #34d399;
    padding: 4px 11px;
    border-radius: 50px;
    font-size: 0.72rem;
    font-weight: 800;
    letter-spacing: 0.8px;
    text-transform: uppercase;
}

.hud-jackpot-pill {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    background: rgba(245, 158, 11, 0.12);
    border: 1px solid rgba(245, 158, 11, 0.35);
    color: #fbbf24;
    padding: 4px 12px;
    border-radius: 50px;
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.76rem;
    font-weight: 800;
}

/* Arena Mode Switcher Tabs */
.stage-mode-tabs {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px 14px;
    background: rgba(10, 15, 30, 0.9);
    border-bottom: 1px solid rgba(255, 255, 255, 0.06);
    overflow-x: auto;
    scrollbar-width: none;
}
.stage-mode-tabs::-webkit-scrollbar {
    display: none;
}
.stage-tab-btn {
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.09);
    color: #94a3b8;
    font-size: 0.76rem;
    font-weight: 700;
    padding: 6px 13px;
    border-radius: 10px;
    white-space: nowrap;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    cursor: pointer;
    transition: all 0.2s ease;
}
.stage-tab-btn:hover {
    color: #ffffff;
    background: rgba(255, 255, 255, 0.09);
}
.stage-tab-btn.active {
    background: linear-gradient(135deg, rgba(225, 29, 72, 0.3) 0%, rgba(244, 63, 94, 0.18) 100%);
    border-color: rgba(244, 63, 94, 0.7);
    color: #ffffff;
    box-shadow: 0 0 14px rgba(225, 29, 72, 0.3);
}
.stage-tab-btn[data-mode="wingo"].active {
    background: linear-gradient(135deg, rgba(236, 72, 153, 0.3), rgba(139, 92, 246, 0.2));
    border-color: rgba(236, 72, 153, 0.75);
    box-shadow: 0 0 14px rgba(236, 72, 153, 0.3);
}
.stage-tab-btn[data-mode="mines"].active {
    background: linear-gradient(135deg, rgba(16, 185, 129, 0.3), rgba(5, 150, 105, 0.2));
    border-color: rgba(16, 185, 129, 0.75);
    box-shadow: 0 0 14px rgba(16, 185, 129, 0.3);
}
.stage-tab-btn[data-mode="vortex"].active {
    background: linear-gradient(135deg, rgba(6, 182, 212, 0.3), rgba(2, 132, 199, 0.2));
    border-color: rgba(56, 189, 248, 0.75);
    box-shadow: 0 0 14px rgba(56, 189, 248, 0.3);
}

/* Recent Multiplier Strip (Crash History Style) */
.crash-history-strip {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 5px 14px;
    background: rgba(7, 11, 23, 0.95);
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
    overflow-x: auto;
    scrollbar-width: none;
}
.crash-history-strip::-webkit-scrollbar {
    display: none;
}
.mult-chip {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.7rem;
    font-weight: 800;
    padding: 2px 9px;
    border-radius: 50px;
    white-space: nowrap;
    border: 1px solid transparent;
}
.mult-chip.m-blue { background: rgba(56, 189, 248, 0.14); color: #38bdf8; border-color: rgba(56, 189, 248, 0.3); }
.mult-chip.m-purple { background: rgba(168, 85, 247, 0.18); color: #c084fc; border-color: rgba(168, 85, 247, 0.35); }
.mult-chip.m-gold { background: rgba(245, 158, 11, 0.18); color: #fbbf24; border-color: rgba(245, 158, 11, 0.4); }
.mult-chip.m-pink { background: rgba(236, 72, 153, 0.18); color: #f472b6; border-color: rgba(236, 72, 153, 0.4); }

/* Live Stage Viewport (4-Game Auto Slider) */
.arena-viewport {
    position: relative;
    height: 180px;
    background: linear-gradient(180deg, #060914 0%, #090f22 100%);
    overflow: hidden;
}
.hero-slider-track {
    display: flex;
    width: 100%;
    height: 100%;
    transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1);
    will-change: transform;
}
.hero-slide {
    flex: 0 0 100%;
    width: 100%;
    height: 100%;
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 10px 44px 24px;
    overflow: hidden;
}
.hero-slide.slide-aviator {
    background: radial-gradient(circle at 50% 65%, rgba(225, 29, 72, 0.2), transparent 68%);
}
.hero-slide.slide-wingo {
    background: radial-gradient(circle at 50% 50%, rgba(236, 72, 153, 0.18), transparent 68%);
}
.hero-slide.slide-mines {
    background: radial-gradient(circle at 50% 50%, rgba(16, 185, 129, 0.18), transparent 68%);
}
.hero-slide.slide-vortex {
    background: radial-gradient(circle at 50% 50%, rgba(6, 182, 212, 0.18), transparent 68%);
}
.slider-nav-btn {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    z-index: 6;
    width: 34px;
    height: 34px;
    border-radius: 50%;
    background: rgba(15, 23, 42, 0.78);
    border: 1px solid rgba(255, 255, 255, 0.18);
    color: #f8fafc;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.85rem;
    cursor: pointer;
    backdrop-filter: blur(8px);
    transition: all 0.2s ease;
}
.slider-nav-btn:hover {
    background: rgba(56, 189, 248, 0.28);
    border-color: #38bdf8;
    color: #ffffff;
    transform: translateY(-50%) scale(1.08);
}
.slider-nav-btn.prev { left: 10px; }
.slider-nav-btn.next { right: 10px; }

.slider-dots-bar {
    position: absolute;
    bottom: 10px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 6;
    display: flex;
    align-items: center;
    gap: 7px;
    background: rgba(5, 9, 20, 0.68);
    border: 1px solid rgba(255, 255, 255, 0.1);
    padding: 4px 10px;
    border-radius: 50px;
    backdrop-filter: blur(8px);
}
.slider-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: rgba(148, 163, 184, 0.4);
    border: none;
    padding: 0;
    cursor: pointer;
    transition: all 0.25s ease;
}
.slider-dot.active {
    width: 22px;
    border-radius: 50px;
    background: linear-gradient(90deg, #38bdf8, #f43f5e);
    box-shadow: 0 0 10px rgba(56, 189, 248, 0.6);
}
.slider-progress-line {
    position: absolute;
    bottom: 0;
    left: 0;
    height: 2px;
    width: 0%;
    background: linear-gradient(90deg, #38bdf8, #f43f5e, #fbbf24);
    z-index: 7;
}
#heroCrashCanvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    display: block;
}

.viewport-overlay-hud {
    position: relative;
    z-index: 3;
    text-align: center;
    pointer-events: none;
    padding: 0 16px;
}
.stage-status-label {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 0.68rem;
    font-weight: 800;
    letter-spacing: 1.5px;
    text-transform: uppercase;
    color: #94a3b8;
    background: rgba(0, 0, 0, 0.55);
    border: 1px solid rgba(255, 255, 255, 0.12);
    padding: 3px 12px;
    border-radius: 50px;
    margin-bottom: 6px;
}
.stage-big-multiplier {
    font-family: 'Outfit', sans-serif;
    font-size: clamp(2rem, 4vw, 2.85rem);
    font-weight: 900;
    letter-spacing: -1px;
    line-height: 1;
    color: #ffffff;
    text-shadow: 0 0 28px rgba(244, 63, 94, 0.65), 0 4px 12px rgba(0, 0, 0, 0.8);
}
.stage-sub-caption {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.78rem;
    font-weight: 700;
    color: #cbd5e1;
    margin-top: 6px;
    text-shadow: 0 2px 8px rgba(0, 0, 0, 0.85);
}

/* Slide Inner Content */
.stage-preview-panel {
    display: flex;
    position: relative;
    z-index: 3;
    width: 100%;
    height: 100%;
    align-items: center;
    justify-content: center;
    flex-direction: column;
    text-align: center;
}

/* WinGo Live Orb Preview */
.wingo-orbs-row {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    margin: 6px 0;
}
.wingo-orb {
    width: 46px;
    height: 46px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: 'Outfit', sans-serif;
    font-weight: 900;
    font-size: 1.05rem;
    color: #fff;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5), inset 0 2px 6px rgba(255, 255, 255, 0.45);
    animation: orbFloat 2.6s ease-in-out infinite;
}
.wingo-orb.orb-green { background: radial-gradient(circle at 30% 30%, #34d399, #059669); animation-delay: 0s; }
.wingo-orb.orb-violet { background: radial-gradient(circle at 30% 30%, #c084fc, #7c3aed); animation-delay: 0.35s; }
.wingo-orb.orb-red { background: radial-gradient(circle at 30% 30%, #fb7185, #e11d48); animation-delay: 0.7s; }
@keyframes orbFloat {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-7px); }
}

/* Mines 5x5 Mini Grid Preview */
.mini-mines-grid {
    display: grid;
    grid-template-columns: repeat(5, 24px);
    gap: 4px;
}
.mini-mine-cell {
    width: 24px;
    height: 24px;
    border-radius: 6px;
    background: rgba(30, 41, 59, 0.85);
    border: 1px solid rgba(148, 163, 184, 0.2);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.7rem;
    transition: all 0.25s ease;
}
.mini-mine-cell.is-gem {
    background: linear-gradient(135deg, rgba(16, 185, 129, 0.3), rgba(5, 150, 105, 0.2));
    border-color: #10b981;
    color: #34d399;
    box-shadow: 0 0 12px rgba(16, 185, 129, 0.45);
    transform: scale(1.06);
}

/* Vortex Spinning Ring Preview */
.vortex-ring-box {
    width: 88px;
    height: 88px;
    border-radius: 50%;
    background: conic-gradient(#06b6d4, #8b5cf6, #ec4899, #f59e0b, #10b981, #06b6d4);
    padding: 5px;
    display: flex;
    align-items: center;
    justify-content: center;
    animation: vortexSpin 6s linear infinite;
    box-shadow: 0 0 32px rgba(6, 182, 212, 0.45);
}
.vortex-ring-inner {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    background: #070b18;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    animation: vortexSpinReverse 6s linear infinite;
}
@keyframes vortexSpin { 100% { transform: rotate(360deg); } }
@keyframes vortexSpinReverse { 100% { transform: rotate(-360deg); } }

/* Bottom Control Deck of Hero Stage */
.arena-control-deck {
    background: rgba(12, 19, 38, 0.96);
    border-top: 1px solid rgba(255, 255, 255, 0.08);
    padding: 9px 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 12px;
}

.btn-arcade-play {
    background: linear-gradient(135deg, #e11d48 0%, #f97316 100%);
    color: #ffffff;
    border: 1px solid rgba(255, 255, 255, 0.28);
    border-radius: 14px;
    padding: 10px 22px;
    font-family: 'Outfit', sans-serif;
    font-weight: 800;
    font-size: 0.92rem;
    letter-spacing: 0.6px;
    text-decoration: none;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    box-shadow: 0 6px 22px rgba(225, 29, 72, 0.45);
    transition: all 0.22s ease;
}
.btn-arcade-play:hover {
    color: #ffffff;
    transform: translateY(-2px);
    box-shadow: 0 10px 28px rgba(225, 29, 72, 0.65);
}

.btn-arcade-wallet {
    background: rgba(16, 185, 129, 0.14);
    color: #34d399;
    border: 1px solid rgba(16, 185, 129, 0.4);
    border-radius: 14px;
    padding: 9px 16px;
    font-weight: 800;
    font-size: 0.84rem;
    text-decoration: none;
    display: inline-flex;
    align-items: center;
    gap: 7px;
    transition: all 0.2s ease;
}
.btn-arcade-wallet:hover {
    background: #10b981;
    color: #052e16;
}

/* Right Panel: 2x2 Arcade Launchers + Telemetry */
.hero-arena-card {
    border-radius: 18px;
    padding: 14px 15px;
    color: #ffffff;
    text-decoration: none;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    height: 100%;
    min-height: 136px;
    transition: all 0.28s cubic-bezier(0.34, 1.56, 0.64, 1);
    position: relative;
    overflow: hidden;
    backdrop-filter: blur(14px);
}
.hero-arena-card:hover {
    transform: translateY(-4px) scale(1.02);
    color: #ffffff;
}
.hero-arena-card::after {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0; height: 1px;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.45), transparent);
}

.telemetry-strip {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
    margin-top: 12px;
}
.telemetry-chip {
    background: rgba(15, 23, 42, 0.78);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 14px;
    padding: 9px 10px;
    display: flex;
    align-items: center;
    gap: 8px;
}
.telemetry-chip-icon {
    width: 30px;
    height: 30px;
    border-radius: 9px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.85rem;
    flex-shrink: 0;
}

/* ========================================================
   DARK CATEGORY PILLS & SEARCH BAR
   ======================================================== */
.category-scroll-wrap {
    display: flex;
    align-items: center;
    gap: 10px;
    overflow-x: auto;
    padding-bottom: 6px;
    scrollbar-width: none;
}
.category-scroll-wrap::-webkit-scrollbar {
    display: none;
}
.category-btn {
    background: rgba(15, 23, 42, 0.85);
    border: 1px solid rgba(255, 255, 255, 0.1);
    color: #94a3b8;
    font-weight: 700;
    font-size: 0.88rem;
    padding: 9px 18px;
    border-radius: 50px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    white-space: nowrap;
    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    text-decoration: none;
}
.category-btn:hover {
    background: rgba(30, 41, 59, 0.95);
    color: #ffffff;
    border-color: rgba(56, 189, 248, 0.35);
    transform: translateY(-2px);
}
.category-btn.active {
    background: linear-gradient(135deg, #0284c7 0%, #0369a1 100%);
    color: #ffffff;
    border-color: #38bdf8;
    box-shadow: 0 6px 20px rgba(2, 132, 199, 0.45);
    transform: translateY(-2px);
}
.category-btn .category-count {
    background: rgba(255, 255, 255, 0.08);
    color: #cbd5e1;
    padding: 2px 8px;
    border-radius: 20px;
    font-size: 0.72rem;
}
.category-btn.active .category-count {
    background: rgba(255, 255, 255, 0.24);
    color: #fff;
}

/* ========================================================
   ULTRA-PREMIUM CASINO GAME CARDS
   ======================================================== */
.game-card-wrapper {
    transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.25s ease;
}

.luxury-game-card {
    background: linear-gradient(180deg, #0e172a 0%, #070d1c 100%);
    border: 1px solid rgba(255, 255, 255, 0.09);
    border-radius: 24px;
    overflow: hidden;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    position: relative;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.12);
    transition: all 0.35s cubic-bezier(0.22, 1, 0.36, 1);
    isolation: isolate;
}

.luxury-game-card:hover {
    transform: translateY(-8px) scale(1.012);
    border-color: rgba(255, 255, 255, 0.28);
    box-shadow: 0 24px 50px -8px rgba(0, 0, 0, 0.75),
                0 0 35px -5px var(--card-accent, rgba(2, 132, 199, 0.4)),
                inset 0 1px 0 rgba(255, 255, 255, 0.25);
}

.card-art-banner {
    padding: 22px 20px 18px;
    position: relative;
    overflow: hidden;
    color: #ffffff;
    min-height: 172px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
}

.card-art-banner::before {
    content: '';
    position: absolute;
    inset: 0;
    background-image: radial-gradient(rgba(255, 255, 255, 0.12) 1px, transparent 1px);
    background-size: 16px 16px;
    opacity: 0.35;
    pointer-events: none;
    z-index: 1;
}

.card-art-banner::after {
    content: '';
    position: absolute;
    bottom: 0; left: 0; right: 0;
    height: 55px;
    background: linear-gradient(to top, #0e172a, transparent);
    pointer-events: none;
    z-index: 1;
}

.luxury-game-card .card-shimmer-sweep {
    position: absolute;
    top: 0;
    left: -150%;
    width: 100%;
    height: 100%;
    background: linear-gradient(
        115deg,
        transparent 20%,
        rgba(255, 255, 255, 0.06) 45%,
        rgba(255, 255, 255, 0.16) 50%,
        rgba(255, 255, 255, 0.06) 55%,
        transparent 80%
    );
    transform: skewX(-20deg);
    pointer-events: none;
    z-index: 5;
    transition: left 0.75s ease;
}
.luxury-game-card:hover .card-shimmer-sweep {
    left: 150%;
}

.game-status-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 0.7rem;
    font-weight: 800;
    letter-spacing: 0.5px;
    padding: 4px 11px;
    border-radius: 50px;
    backdrop-filter: blur(8px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
}
.game-status-chip.is-live {
    background: rgba(225, 29, 72, 0.35);
    border: 1px solid rgba(244, 63, 94, 0.6);
    color: #fff;
}
.game-status-chip.is-live-success {
    background: rgba(16, 185, 129, 0.35);
    border: 1px solid rgba(52, 211, 153, 0.6);
    color: #fff;
}
.game-status-chip.is-upcoming {
    background: rgba(100, 116, 139, 0.35);
    border: 1px solid rgba(148, 163, 184, 0.4);
    color: #e2e8f0;
}

.game-cat-chip {
    font-size: 0.68rem;
    font-weight: 700;
    color: #e2e8f0;
    background: rgba(0, 0, 0, 0.45);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.15);
    padding: 4px 10px;
    border-radius: 50px;
    letter-spacing: 0.4px;
}

.game-3d-icon-box {
    width: 60px;
    height: 60px;
    border-radius: 18px;
    background: linear-gradient(135deg, rgba(255, 255, 255, 0.28) 0%, rgba(255, 255, 255, 0.08) 100%);
    backdrop-filter: blur(12px);
    border: 1px solid rgba(255, 255, 255, 0.4);
    box-shadow: 0 12px 28px rgba(0, 0, 0, 0.35), inset 0 1px 1px rgba(255, 255, 255, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.85rem;
    color: #ffffff;
    margin-bottom: 12px;
    transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
    position: relative;
}
.luxury-game-card:hover .game-3d-icon-box {
    transform: scale(1.12) rotate(4deg);
    box-shadow: 0 14px 34px rgba(0, 0, 0, 0.45), 0 0 20px var(--card-accent, rgba(255,255,255,0.3));
}

.game-card-title {
    font-family: 'Outfit', sans-serif;
    font-weight: 800;
    font-size: 1.25rem;
    color: #ffffff;
    margin-bottom: 0;
    letter-spacing: -0.3px;
    line-height: 1.2;
    text-shadow: 0 2px 8px rgba(0,0,0,0.4);
}

.card-content-area {
    padding: 16px 20px 20px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    flex-grow: 1;
    background: linear-gradient(180deg, #0e172a 0%, #070d1c 100%);
    z-index: 2;
}

.game-card-desc {
    font-size: 0.82rem;
    color: #94a3b8;
    line-height: 1.45;
    margin-bottom: 12px;
    min-height: 38px;
}

.game-tags-list {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
    margin-bottom: 14px;
}
.game-tag-pill {
    font-size: 0.68rem;
    font-weight: 700;
    color: #cbd5e1;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 50px;
    padding: 3px 9px;
    display: inline-flex;
    align-items: center;
    letter-spacing: 0.3px;
}

.game-metrics-bar {
    background: rgba(255, 255, 255, 0.035);
    border: 1px solid rgba(255, 255, 255, 0.07);
    border-radius: 14px;
    padding: 10px 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;
    backdrop-filter: blur(8px);
}
.metric-label {
    font-size: 0.64rem;
    font-weight: 800;
    letter-spacing: 0.6px;
    color: #64748b;
    text-transform: uppercase;
    display: block;
    margin-bottom: 2px;
}
.payout-badge {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.82rem;
    font-weight: 800;
    color: #38bdf8;
    text-shadow: 0 0 10px rgba(56, 189, 248, 0.35);
    display: block;
}
.players-online-count {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 0.8rem;
}

.live-radar-dot {
    width: 8px;
    height: 8px;
    background: #10b981;
    border-radius: 50%;
    display: inline-block;
    box-shadow: 0 0 10px #10b981;
    animation: radarPulse 1.8s infinite;
}
@keyframes radarPulse {
    0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7); }
    70% { transform: scale(1.1); box-shadow: 0 0 0 7px rgba(16, 185, 129, 0); }
    100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); }
}

.btn-luxury-play {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding: 11px 20px;
    border-radius: 50px;
    border: 1px solid rgba(255, 255, 255, 0.25);
    color: #ffffff;
    font-weight: 800;
    font-size: 0.85rem;
    letter-spacing: 0.8px;
    text-decoration: none;
    position: relative;
    overflow: hidden;
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.35);
    transition: all 0.28s cubic-bezier(0.4, 0, 0.2, 1);
}
.btn-luxury-play:hover {
    transform: translateY(-2px);
    color: #ffffff;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.45), 0 0 25px var(--card-accent, rgba(255,255,255,0.4));
    border-color: rgba(255, 255, 255, 0.5);
}
.btn-luxury-play .btn-icon-arrow {
    width: 26px;
    height: 26px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.2);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.72rem;
    transition: transform 0.25s ease, background 0.25s ease;
}
.btn-luxury-play:hover .btn-icon-arrow {
    transform: translateX(4px);
    background: rgba(255, 255, 255, 0.35);
}

.btn-luxury-next {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    padding: 11px 20px;
    border-radius: 50px;
    background: linear-gradient(135deg, rgba(245, 158, 11, 0.2) 0%, rgba(217, 119, 6, 0.15) 100%);
    border: 1px solid rgba(245, 158, 11, 0.5);
    color: #fbbf24;
    font-weight: 800;
    font-size: 0.82rem;
    letter-spacing: 0.6px;
    transition: all 0.25s ease;
    box-shadow: 0 4px 14px rgba(245, 158, 11, 0.15);
}
.btn-luxury-next:hover {
    background: linear-gradient(135deg, rgba(245, 158, 11, 0.3) 0%, rgba(217, 119, 6, 0.25) 100%);
    color: #fef08a;
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(245, 158, 11, 0.3);
}

.btn-luxury-disabled {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    padding: 11px 20px;
    border-radius: 50px;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.08);
    color: #64748b;
    font-weight: 700;
    font-size: 0.82rem;
    letter-spacing: 0.6px;
    cursor: not-allowed;
}

/* Live Big Winners Ticker Bar */
.winners-ticker-bar {
    background: linear-gradient(135deg, #090e1a 0%, #111a2f 100%);
    border: 1px solid rgba(245, 158, 11, 0.22);
    border-radius: 16px;
    padding: 11px 16px;
    color: #fff;
    display: flex;
    align-items: center;
    gap: 16px;
    overflow: hidden;
    box-shadow: 0 8px 26px rgba(0, 0, 0, 0.4);
    position: relative;
}
.ticker-badge {
    background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
    color: #000;
    font-weight: 800;
    font-size: 0.72rem;
    padding: 5px 12px;
    border-radius: 50px;
    white-space: nowrap;
    display: flex;
    align-items: center;
    gap: 6px;
    box-shadow: 0 2px 12px rgba(245, 158, 11, 0.45);
    flex-shrink: 0;
    z-index: 2;
}
.ticker-marquee-wrapper {
    overflow: hidden;
    white-space: nowrap;
    flex-grow: 1;
    position: relative;
}
.ticker-scroll-content {
    display: inline-flex;
    align-items: center;
    gap: 28px;
    animation: tickerScroll 35s linear infinite;
}
.winners-ticker-bar:hover .ticker-scroll-content {
    animation-play-state: paused;
}
@keyframes tickerScroll {
    0% { transform: translateX(0); }
    100% { transform: translateX(-50%); }
}
.ticker-item {
    font-size: 0.82rem;
    color: #cbd5e1;
    display: inline-flex;
    align-items: center;
    gap: 8px;
}
.ticker-win-amt {
    color: #10b981;
    font-weight: 800;
    font-family: 'JetBrains Mono', monospace;
}

/* Dark Search Input */
.search-game-box {
    position: relative;
    min-width: 250px;
}
.search-game-box input {
    border-radius: 50px;
    padding: 9px 16px 9px 38px;
    font-size: 0.85rem;
    background: rgba(15, 23, 42, 0.9);
    color: #f8fafc;
    border: 1px solid rgba(56, 189, 248, 0.25);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.35);
}
.search-game-box input::placeholder {
    color: #64748b;
}
.search-game-box input:focus {
    background: rgba(15, 23, 42, 1);
    color: #ffffff;
    border-color: #38bdf8;
    box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.2);
}
.search-game-box i {
    position: absolute;
    top: 50%;
    left: 14px;
    transform: translateY(-50%);
    color: #38bdf8;
    font-size: 0.85rem;
}

/* Bottom Player Command Dock */
.player-command-dock {
    background: linear-gradient(135deg, #0b1122 0%, #090e1c 100%);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 22px;
    padding: 18px;
    box-shadow: 0 12px 35px rgba(0, 0, 0, 0.45);
}
.dock-action-tile {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 14px 16px;
    border-radius: 16px;
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.08);
    color: #f1f5f9;
    text-decoration: none;
    transition: all 0.22s ease;
    height: 100%;
}
.dock-action-tile:hover {
    background: rgba(56, 189, 248, 0.08);
    border-color: rgba(56, 189, 248, 0.35);
    color: #ffffff;
    transform: translateY(-3px);
}
.dock-tile-icon {
    width: 44px;
    height: 44px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.2rem;
    flex-shrink: 0;
}

@media (max-width: 767px) {
    .game-console-hero {
        padding: 8px;
        border-radius: 18px;
    }
    .arena-viewport {
        height: 160px;
    }
    .player-command-dock {
        padding: 10px !important;
        border-radius: 14px !important;
    }
    .dock-action-tile {
        padding: 8px 10px !important;
        border-radius: 12px !important;
        gap: 8px !important;
    }
    .dock-tile-icon {
        width: 34px !important;
        height: 34px !important;
        border-radius: 9px !important;
        font-size: 0.95rem !important;
    }
}
@media (max-width: 575.98px) {
    .luxury-game-card {
        border-radius: 14px !important;
    }
    .card-art-banner {
        min-height: 0 !important;
        height: auto !important;
        padding: 9px 9px 10px !important;
    }
    .card-art-banner::after {
        height: 26px !important;
    }
    .game-status-chip {
        font-size: 0.56rem !important;
        padding: 2px 7px !important;
        gap: 4px !important;
        max-width: 100%;
    }
    .game-cat-chip {
        display: none !important;
    }
    .game-3d-icon-box {
        width: 34px !important;
        height: 34px !important;
        border-radius: 10px !important;
        font-size: 1rem !important;
        margin-bottom: 6px !important;
    }
    .card-content-area,
    .luxury-game-card > div:not(.card-art-banner),
    .luxury-game-card .card-body,
    .luxury-game-card .p-3,
    .luxury-game-card .p-4 {
        padding: 8px 9px 9px !important;
    }
    .luxury-game-card h4,
    .luxury-game-card h5,
    .luxury-game-card h6,
    .luxury-game-card .game-card-title,
    .luxury-game-card .fw-bold.fs-5 {
        font-size: 0.84rem !important;
        line-height: 1.2 !important;
        margin-bottom: 2px !important;
    }
    .game-card-desc {
        font-size: 0.67rem !important;
        line-height: 1.25 !important;
        margin-bottom: 7px !important;
        min-height: 0 !important;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
    }
    .game-tags-list {
        display: none !important;
    }
    .game-metrics-bar {
        padding: 5px 7px !important;
        margin-bottom: 7px !important;
        border-radius: 9px !important;
        font-size: 0.64rem !important;
        gap: 4px !important;
    }
    .metric-label {
        font-size: 0.54rem !important;
        letter-spacing: 0.3px !important;
        margin-bottom: 1px !important;
    }
    .payout-badge {
        font-size: 0.7rem !important;
    }
    .players-online-count {
        font-size: 0.68rem !important;
        gap: 4px !important;
        justify-content: flex-end;
    }
    .players-online-count > span:last-child {
        display: none !important;
    }
    .btn-luxury-play,
    .btn-luxury-next,
    .btn-luxury-disabled {
        padding: 6px 10px !important;
        font-size: 0.7rem !important;
        border-radius: 10px !important;
        letter-spacing: 0.3px !important;
    }
    .btn-luxury-play .btn-icon-arrow {
        width: 20px !important;
        height: 20px !important;
        font-size: 0.62rem !important;
    }
    .dock-action-tile > div:last-child {
        min-width: 0;
    }
    .dock-action-tile .fw-bold {
        font-size: 0.78rem !important;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }
}`;
