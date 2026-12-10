export const WINGO_CSS = `/* Theme CSS Variables: Dark Mode (Default) */
:root, body.wingo-dark-mode {
    --wingo-bg: #090e1a;
    --wingo-topbar-bg: linear-gradient(135deg, #131d31 0%, #0c1424 100%);
    --wingo-card: #111a2e;
    --wingo-card-hover: #16223b;
    --wingo-border: rgba(255, 255, 255, 0.08);
    --wingo-text: #f3f4f6;
    --wingo-text-muted: #94a3b8;
    --wingo-period-id-text: #38bdf8;
    --wingo-period-badge-bg: rgba(56, 189, 248, 0.15);
    --wingo-period-badge-border: rgba(56, 189, 248, 0.4);
    --wingo-period-badge-text: #38bdf8;
    --wingo-table-th-color: #94a3b8;
    --wingo-table-border: rgba(255, 255, 255, 0.08);
    --wingo-tab-bg: linear-gradient(135deg, #131d31 0%, #0d1525 100%);
    --wingo-tab-color: #94a3b8;
    --wingo-timer-card: linear-gradient(135deg, #16223b 0%, #0c1424 100%);
    --wingo-digit-bg: #070b14;
    --wingo-digit-color: #ffffff;
    --wingo-digit-border: rgba(56, 189, 248, 0.4);
    --wingo-chip-bg: #17233c;
    --wingo-chip-color: #cbd5e1;
    --wingo-chip-border: rgba(255, 255, 255, 0.12);
    --wingo-subcard-bg: #0d1525;
    --wingo-subcard-border: rgba(255, 255, 255, 0.1);
    --wingo-wallet-bg: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
    --wingo-theme-btn-bg: #1e293b;
    --wingo-theme-btn-color: #f59e0b;
    --wingo-theme-btn-border: rgba(255, 255, 255, 0.15);
    --wingo-card-shadow: 0 12px 35px rgba(0, 0, 0, 0.35);
}

/* Light Mode Theme Overrides */
body.wingo-light-mode {
    --wingo-bg: #f8fafc;
    --wingo-topbar-bg: #ffffff;
    --wingo-card: #ffffff;
    --wingo-card-hover: #f1f5f9;
    --wingo-border: #e2e8f0;
    --wingo-text: #0f172a;
    --wingo-text-muted: #64748b;
    --wingo-period-id-text: #0284c7;
    --wingo-period-badge-bg: #e0f2fe;
    --wingo-period-badge-border: #7dd3fc;
    --wingo-period-badge-text: #0369a1;
    --wingo-table-th-color: #475569;
    --wingo-table-border: #e2e8f0;
    --wingo-tab-bg: #ffffff;
    --wingo-tab-color: #475569;
    --wingo-timer-card: linear-gradient(135deg, #ffffff 0%, #f0f9ff 100%);
    --wingo-digit-bg: #0f172a;
    --wingo-digit-color: #38bdf8;
    --wingo-digit-border: #0284c7;
    --wingo-chip-bg: #f1f5f9;
    --wingo-chip-color: #1e293b;
    --wingo-chip-border: #cbd5e1;
    --wingo-subcard-bg: #f8fafc;
    --wingo-subcard-border: #e2e8f0;
    --wingo-wallet-bg: linear-gradient(135deg, #0284c7 0%, #0369a1 100%);
    --wingo-theme-btn-bg: #e2e8f0;
    --wingo-theme-btn-color: #0f172a;
    --wingo-theme-btn-border: #cbd5e1;
    --wingo-card-shadow: 0 10px 25px rgba(0, 0, 0, 0.06);
}

body {
    background-color: var(--wingo-bg);
    color: var(--wingo-text);
    transition: background-color 0.25s ease, color 0.25s ease;
}

/* Responsive Container: Fluid on Desktop up to 1420px, Compact on Mobile */
.wingo-container {
    width: 100%;
    max-width: 1200px;
    margin: 0 auto;
    padding: 4px 8px 60px;
    overflow-x: clip;
    box-sizing: border-box;
}
.wingo-container > .row {
    --bs-gutter-x: 16px;
    margin-left: -8px;
    margin-right: -8px;
    max-width: calc(100% + 16px);
}
.wingo-container > .row > [class*="col-"] {
    min-width: 0;
    max-width: 100%;
}
@media (min-width: 992px) {
    .wingo-container {
        padding: 4px 8px 40px;
    }
}

/* Top Bar Header */
.wingo-topbar {
    background: var(--wingo-topbar-bg);
    border: 1px solid var(--wingo-border);
    border-radius: 14px;
    padding: 8px 14px;
    box-shadow: var(--wingo-card-shadow);
    margin-bottom: 10px;
    transition: all 0.25s ease;
}

/* Mode Navigation Tabs (30s, 1m, 3m, 5m) */
.mode-tabs-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
    margin-bottom: 10px;
}
.mode-tab-btn {
    background: var(--wingo-tab-bg);
    border: 1px solid var(--wingo-border);
    border-radius: 12px;
    padding: 8px 8px;
    text-align: center;
    color: var(--wingo-tab-color);
    font-weight: 700;
    font-size: 0.82rem;
    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    cursor: pointer;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    position: relative;
    text-decoration: none;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.1);
}
.mode-tab-btn:hover {
    background: var(--wingo-card-hover);
    color: var(--wingo-text);
    transform: translateY(-2px);
}
.mode-tab-btn.active {
    background: linear-gradient(135deg, #0284c7 0%, #0369a1 100%);
    color: #ffffff;
    border-color: #38bdf8;
    box-shadow: 0 8px 24px rgba(2, 132, 199, 0.45);
    transform: translateY(-2px);
}
.mode-tab-btn.active::after {
    content: '';
    position: absolute;
    bottom: -5px;
    left: 50%;
    transform: translateX(-50%);
    width: 24px;
    height: 4px;
    background: #38bdf8;
    border-radius: 4px;
    box-shadow: 0 0 10px #38bdf8;
}
.mode-tab-subtitle {
    font-size: 0.7rem;
    font-weight: 600;
    opacity: 0.85;
}

/* Timer & Info Studio Card */
.timer-card {
    background: var(--wingo-timer-card);
    border: 1px solid var(--wingo-border);
    border-radius: 16px;
    padding: 12px 16px;
    margin-bottom: 10px;
    box-shadow: var(--wingo-card-shadow);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: wrap;
    transition: all 0.25s ease;
}

/* Period ID Badge with High Contrast */
.period-badge {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.95rem;
    font-weight: 800;
    background: var(--wingo-period-badge-bg);
    border: 1px solid var(--wingo-period-badge-border);
    padding: 6px 14px;
    border-radius: 12px;
    color: var(--wingo-period-badge-text);
    display: inline-flex;
    align-items: center;
    gap: 8px;
    letter-spacing: 0.5px;
}
.period-badge #labelPeriodId {
    color: var(--wingo-period-badge-text);
    font-weight: 800;
}

/* High-contrast Period ID in Tables */
.period-id-cell {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.92rem;
    font-weight: 800;
    letter-spacing: 0.5px;
    color: var(--wingo-period-id-text) !important;
}

.recent-balls-strip {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-top: 6px;
    flex-wrap: wrap;
}

/* Flip Countdown Clock */
.clock-container {
    text-align: right;
}
.clock-label {
    font-size: 0.7rem;
    text-transform: uppercase;
    font-weight: 800;
    letter-spacing: 1px;
    color: #0284c7;
    margin-bottom: 3px;
}
body.wingo-dark-mode .clock-label {
    color: #38bdf8;
}
.clock-digits {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-family: 'JetBrains Mono', monospace;
    font-size: 1.65rem;
    font-weight: 900;
    color: var(--wingo-digit-color);
}
.digit-box {
    background: var(--wingo-digit-bg);
    border: 2px solid var(--wingo-digit-border);
    border-radius: 9px;
    padding: 3px 9px;
    min-width: 40px;
    text-align: center;
    box-shadow: inset 0 3px 8px rgba(0,0,0,0.6);
    color: var(--wingo-digit-color);
    line-height: 1.1;
}
.clock-separator {
    color: #38bdf8;
    font-weight: 900;
    animation: pulseHeart 1s infinite alternate;
}

/* Betting Board Container & 5-Second Lock Overlay */
.board-wrapper {
    position: relative;
    background: var(--wingo-card);
    border: 1px solid var(--wingo-border);
    border-radius: 16px;
    padding: 14px 16px;
    box-shadow: var(--wingo-card-shadow);
    margin-bottom: 12px;
    overflow: hidden;
    transition: all 0.25s ease;
}

/* Lock Screen Overlay */
.lock-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(9, 14, 26, 0.95);
    backdrop-filter: blur(10px);
    z-index: 50;
    display: none;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    border-radius: 22px;
    text-align: center;
    animation: fadeIn 0.2s ease-in-out;
}
.lock-overlay.active {
    display: flex;
}
.lock-countdown-giant {
    font-family: 'JetBrains Mono', monospace;
    font-size: 6.5rem;
    font-weight: 900;
    color: #ef4444;
    text-shadow: 0 0 45px rgba(239, 68, 68, 0.8);
    line-height: 1;
    margin-bottom: 8px;
    animation: pulseHeart 1s infinite alternate;
}
.lock-text {
    font-size: 1.25rem;
    font-weight: 900;
    color: #f8fafc;
    letter-spacing: 1.5px;
    text-transform: uppercase;
}
.lock-subtext {
    font-size: 0.9rem;
    color: #cbd5e1;
    margin-top: 6px;
}

/* Color Prediction Primary Buttons (Green, Violet, Red) */
.colors-row {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    gap: 10px;
    margin-bottom: 12px;
}
.btn-color-bet {
    border: none;
    border-radius: 12px;
    padding: 10px 10px;
    font-weight: 800;
    font-size: 0.98rem;
    color: #fff;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    position: relative;
    overflow: hidden;
}
.btn-color-bet:hover {
    transform: translateY(-3px);
    filter: brightness(1.12);
}
.btn-color-bet:active {
    transform: scale(0.97);
}
.btn-color-green {
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    box-shadow: 0 8px 22px rgba(16, 185, 129, 0.45);
}
.btn-color-violet {
    background: linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%);
    box-shadow: 0 8px 22px rgba(139, 92, 246, 0.45);
}
.btn-color-red {
    background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
    box-shadow: 0 8px 22px rgba(239, 68, 68, 0.45);
}
.color-payout-tag {
    font-size: 0.78rem;
    font-weight: 700;
    opacity: 0.95;
    letter-spacing: 0.5px;
    background: rgba(0, 0, 0, 0.25);
    padding: 2px 10px;
    border-radius: 20px;
}

/* Number Balls Grid (0 to 9) */
.numbers-grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 8px;
    margin-bottom: 12px;
}
@media (min-width: 1200px) {
    .numbers-grid {
        grid-template-columns: repeat(10, 1fr);
        gap: 8px;
    }
}
.num-ball-wrap {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 3px;
}
.num-ball-btn {
    width: 100%;
    max-width: 48px;
    aspect-ratio: 1;
    border-radius: 50%;
    border: 2px solid rgba(255, 255, 255, 0.3);
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: 'Outfit', sans-serif;
    font-size: 1.2rem;
    font-weight: 900;
    color: #ffffff;
    cursor: pointer;
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.4);
    transition: all 0.22s cubic-bezier(0.4, 0, 0.2, 1);
    text-shadow: 0 2px 4px rgba(0,0,0,0.6);
}
.num-ball-btn:hover {
    transform: scale(1.12);
    filter: brightness(1.2);
}
.num-ball-btn:active {
    transform: scale(0.94);
}

/* Ball Colors matching WinGo Rules */
.ball-green {
    background: radial-gradient(circle at 35% 35%, #34d399, #059669);
    box-shadow: 0 6px 18px rgba(16, 185, 129, 0.5);
}
.ball-red {
    background: radial-gradient(circle at 35% 35%, #f87171, #dc2626);
    box-shadow: 0 6px 18px rgba(239, 68, 68, 0.5);
}
/* Ball 0: Dual Red + Violet */
.ball-dual-0 {
    background: linear-gradient(135deg, #ef4444 50%, #8b5cf6 50%);
    box-shadow: 0 6px 18px rgba(239, 68, 68, 0.45);
}
/* Ball 5: Dual Green + Violet */
.ball-dual-5 {
    background: linear-gradient(135deg, #10b981 50%, #8b5cf6 50%);
    box-shadow: 0 6px 18px rgba(16, 185, 129, 0.45);
}
.ball-multiplier-tag {
    font-size: 0.74rem;
    font-weight: 800;
    color: var(--wingo-text-muted);
}

/* Multiplier Chips Quick Row */
.chips-row {
    display: flex;
    align-items: center;
    gap: 8px;
    overflow-x: auto;
    padding-bottom: 4px;
    margin-bottom: 12px;
    scrollbar-width: none;
}
.chips-row::-webkit-scrollbar {
    display: none;
}
.multiplier-chip {
    background: var(--wingo-chip-bg);
    border: 1px solid var(--wingo-chip-border);
    color: var(--wingo-chip-color);
    font-weight: 700;
    font-size: 0.78rem;
    padding: 5px 12px;
    border-radius: 20px;
    cursor: pointer;
    white-space: nowrap;
    transition: all 0.2s;
}
.multiplier-chip:hover {
    background: var(--wingo-card-hover);
    color: var(--wingo-text);
}
.multiplier-chip.active {
    background: linear-gradient(135deg, #ec4899, #8b5cf6);
    border-color: #f472b6;
    color: #fff;
    box-shadow: 0 3px 12px rgba(236, 72, 153, 0.45);
}

/* Big / Small Choice Buttons */
.big-small-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
}
.btn-big-small {
    border: none;
    border-radius: 12px;
    padding: 10px 14px;
    font-weight: 900;
    font-size: 1rem;
    color: #fff;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    transition: all 0.2s;
}
.btn-big-small:hover {
    transform: translateY(-2px);
    filter: brightness(1.12);
}
.btn-big-small:active {
    transform: scale(0.97);
}
.btn-big {
    background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
    box-shadow: 0 8px 24px rgba(245, 158, 11, 0.45);
}
.btn-small {
    background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
    box-shadow: 0 8px 24px rgba(59, 130, 246, 0.45);
}

/* Combination (Color + Size) Choice Buttons */
.combos-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
}
@media (min-width: 768px) {
    .combos-grid {
        grid-template-columns: repeat(3, 1fr);
        gap: 10px;
    }
}
.btn-combo-card {
    border: none;
    border-radius: 12px;
    padding: 9px 8px;
    font-weight: 800;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.25);
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    position: relative;
    overflow: hidden;
    color: #fff;
    text-align: center;
}
.btn-combo-card:hover {
    transform: translateY(-2px);
    filter: brightness(1.12);
}
.btn-combo-card:active {
    transform: scale(0.97);
}
.combo-green-big, .combo-green-small {
    background: linear-gradient(135deg, #059669 0%, #10b981 100%);
    box-shadow: 0 6px 18px rgba(16, 185, 129, 0.35);
}
.combo-red-big, .combo-red-small {
    background: linear-gradient(135deg, #dc2626 0%, #ef4444 100%);
    box-shadow: 0 6px 18px rgba(239, 68, 68, 0.35);
}
.combo-violet-big, .combo-violet-small {
    background: linear-gradient(135deg, #6d28d9 0%, #8b5cf6 100%);
    box-shadow: 0 6px 18px rgba(139, 92, 246, 0.35);
}
.combo-subtext {
    font-size: 0.72rem;
    font-weight: 600;
    opacity: 0.9;
}
.combo-badge {
    font-size: 0.8rem;
    font-weight: 800;
    background: rgba(0, 0, 0, 0.3);
    padding: 2px 10px;
    border-radius: 20px;
    margin-top: 2px;
}

/* Desktop Sidebar Cards */
.sidebar-widget-card,
.sidebar-widget-card.p-4 {
    background: var(--wingo-card);
    border: 1px solid var(--wingo-border);
    border-radius: 16px;
    padding: 14px !important;
    box-shadow: var(--wingo-card-shadow);
    margin-bottom: 12px;
    transition: all 0.25s ease;
}
.wallet-hero-box {
    background: var(--wingo-wallet-bg);
    border: 1px solid var(--wingo-border);
    border-radius: 14px;
    padding: 12px 14px;
    position: relative;
    overflow: hidden;
}
.wallet-hero-box .fs-2 {
    font-size: 1.55rem !important;
}
.sidebar-widget-card .p-3 {
    padding: 9px 12px !important;
}
.sidebar-widget-card .mb-3 {
    margin-bottom: 8px !important;
}
.sidebar-widget-card .btn-primary.py-3 {
    padding-top: 9px !important;
    padding-bottom: 9px !important;
}
.wallet-hero-box::after {
    content: '';
    position: absolute;
    top: -30px;
    right: -30px;
    width: 100px;
    height: 100px;
    background: radial-gradient(circle, rgba(56, 189, 248, 0.2) 0%, transparent 70%);
    pointer-events: none;
}

/* Desktop Bet Slip Console */
.bet-slip-panel {
    background: var(--wingo-subcard-bg);
    border: 1px solid var(--wingo-subcard-border);
    border-radius: 18px;
    padding: 20px;
}
.contract-pill {
    background: var(--wingo-chip-bg);
    border: 1px solid var(--wingo-chip-border);
    color: var(--wingo-chip-color);
    font-weight: 700;
    font-size: 0.82rem;
    padding: 6px 12px;
    border-radius: 10px;
    cursor: pointer;
    transition: all 0.2s;
}
.contract-pill.active {
    background: #0284c7;
    border-color: #38bdf8;
    color: #fff;
    box-shadow: 0 4px 12px rgba(2, 132, 199, 0.4);
}
.qty-btn {
    width: 34px;
    height: 34px;
    border-radius: 9px;
    background: var(--wingo-chip-bg);
    border: 1px solid var(--wingo-chip-border);
    color: var(--wingo-text);
    font-size: 1rem;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.2s;
}
.qty-btn:hover {
    background: var(--wingo-card-hover);
}

/* Theme Toggle Button */
.btn-theme-toggle {
    background: var(--wingo-theme-btn-bg);
    color: var(--wingo-theme-btn-color);
    border: 1px solid var(--wingo-theme-btn-border);
    transition: all 0.2s;
}
.btn-theme-toggle:hover {
    filter: brightness(1.15);
}

/* Live Analytics Stats */
.stat-progress-bar {
    height: 10px;
    border-radius: 50px;
    overflow: hidden;
    background: var(--wingo-chip-bg);
    display: flex;
}

/* Bottom Info & Records Tabs */
.tabs-header-wrap {
    display: flex;
    border-bottom: 1px solid var(--wingo-border);
    margin-bottom: 12px;
}
.record-tab-btn {
    flex: 1;
    background: transparent;
    border: none;
    border-bottom: 3px solid transparent;
    color: var(--wingo-text-muted);
    font-weight: 700;
    font-size: 0.86rem;
    padding: 8px 8px;
    cursor: pointer;
    transition: all 0.2s;
    text-align: center;
}
.record-tab-btn.active {
    color: #0284c7;
    border-bottom-color: #0284c7;
}
body.wingo-dark-mode .record-tab-btn.active {
    color: #38bdf8;
    border-bottom-color: #38bdf8;
}

/* Custom Tables inside dark/light theme */
.table-dark-custom {
    width: 100%;
    color: var(--wingo-text);
    font-size: 0.84rem;
}
.table-dark-custom th {
    color: var(--wingo-table-th-color);
    font-weight: 800;
    font-size: 0.74rem;
    text-transform: uppercase;
    border-bottom: 2px solid var(--wingo-table-border);
    padding: 8px 8px;
}
.table-dark-custom td {
    padding: 8px 8px;
    border-bottom: 1px solid var(--wingo-table-border);
    vertical-align: middle;
}

/* Ball badge for records */
.ball-mini {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    font-weight: 800;
    font-size: 0.78rem;
    color: #fff;
    box-shadow: 0 2px 8px rgba(0,0,0,0.3);
}

/* Mobile Sheet modal */
.bet-modal-sheet .modal-content {
    background: var(--wingo-card);
    border: 1px solid var(--wingo-border);
    border-radius: 24px;
    color: var(--wingo-text);
    box-shadow: 0 -10px 40px rgba(0, 0, 0, 0.4);
}

/* Result Celebration Modal */
.celebration-modal .modal-content {
    background: radial-gradient(circle at center, #1e1b4b 0%, #090e1a 100%);
    border: 2px solid #f59e0b;
    border-radius: 24px;
    text-align: center;
    padding: 28px;
    color: #fff;
}

@keyframes pulseHeart {
    from { transform: scale(0.96); }
    to { transform: scale(1.04); }
}
@keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
}

@media (max-width: 768px) {
    .wingo-container {
        padding: 4px 2px 68px !important;
        overflow-x: hidden !important;
        max-width: 100% !important;
    }
    .wingo-container > .row {
        --bs-gutter-x: 0px !important;
        margin-left: 0 !important;
        margin-right: 0 !important;
        max-width: 100% !important;
    }
    .wingo-container > .row > [class*="col-"] {
        padding-left: 0 !important;
        padding-right: 0 !important;
        min-width: 0 !important;
        max-width: 100% !important;
    }
    .wingo-topbar {
        padding: 8px 10px !important;
        margin-bottom: 8px !important;
        border-radius: 12px !important;
        gap: 6px !important;
        flex-wrap: wrap !important;
    }
    .wingo-topbar h4, .wingo-topbar .fs-5 {
        font-size: 0.95rem !important;
    }
    .mode-tabs-grid {
        display: grid !important;
        grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
        gap: 6px !important;
        margin-bottom: 8px !important;
    }
    .mode-tab-btn {
        padding: 7px 6px !important;
        border-radius: 10px !important;
        font-size: 0.74rem !important;
        gap: 2px !important;
        min-width: 0 !important;
    }
    .mode-tab-subtitle {
        display: none !important;
    }
    .timer-card {
        flex-direction: column !important;
        align-items: stretch !important;
        padding: 10px !important;
        margin-bottom: 8px !important;
        border-radius: 14px !important;
        gap: 8px !important;
        max-width: 100% !important;
        box-sizing: border-box !important;
    }
    .period-badge {
        padding: 3px 8px !important;
        font-size: 0.72rem !important;
        border-radius: 8px !important;
        max-width: 100% !important;
        word-break: break-all !important;
    }
    .recent-balls-strip {
        gap: 4px !important;
        margin-top: 6px !important;
        flex-wrap: wrap !important;
    }
    .ball-mini, .drawn-ball {
        width: 24px !important;
        height: 24px !important;
        font-size: 0.72rem !important;
    }
    .clock-container {
        width: 100% !important;
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
    }
    .clock-label {
        font-size: 0.68rem !important;
        margin-bottom: 0 !important;
    }
    .clock-digits {
        font-size: 1.25rem !important;
        gap: 2px !important;
    }
    .digit-box {
        padding: 2px 6px !important;
        border-radius: 6px !important;
        min-width: 24px !important;
        text-align: center !important;
    }
    .board-wrapper {
        padding: 10px 8px !important;
        border-radius: 14px !important;
        margin-bottom: 10px !important;
        max-width: 100% !important;
        box-sizing: border-box !important;
    }
    .wingo-container .sidebar-widget-card,
    .sidebar-widget-card.p-4 {
        padding: 10px 8px !important;
        border-radius: 14px !important;
        margin-bottom: 10px !important;
        max-width: 100% !important;
        overflow: hidden !important;
        box-sizing: border-box !important;
    }
    .colors-row {
        display: grid !important;
        grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
        gap: 6px !important;
        margin-bottom: 8px !important;
    }
    .btn-color-bet, .color-btn {
        height: auto !important;
        min-height: 44px !important;
        border-radius: 10px !important;
        font-size: 0.76rem !important;
        padding: 7px 4px !important;
        min-width: 0 !important;
        flex-direction: column !important;
        gap: 2px !important;
        line-height: 1.15 !important;
    }
    .color-mult-badge {
        font-size: 0.62rem !important;
        padding: 1px 6px !important;
    }
    .big-small-row {
        display: grid !important;
        grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
        gap: 6px !important;
        margin-bottom: 10px !important;
    }
    .btn-big-small, .size-btn {
        height: auto !important;
        min-height: 40px !important;
        border-radius: 10px !important;
        font-size: 0.8rem !important;
        padding: 7px 8px !important;
        min-width: 0 !important;
    }
    .numbers-grid {
        display: grid !important;
        grid-template-columns: repeat(5, minmax(0, 1fr)) !important;
        gap: 6px !important;
        padding: 8px 6px !important;
        border-radius: 12px !important;
        margin-bottom: 10px !important;
    }
    .num-ball-btn, .number-btn {
        width: 40px !important;
        height: 40px !important;
        font-size: 0.9rem !important;
        margin: 0 auto !important;
    }
    .chips-row {
        display: flex !important;
        flex-wrap: wrap !important;
        gap: 5px !important;
        margin-bottom: 10px !important;
    }
    .multiplier-chip {
        padding: 4px 8px !important;
        font-size: 0.72rem !important;
        border-radius: 8px !important;
    }
    .combos-grid {
        display: grid !important;
        grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
        gap: 6px !important;
    }
    .btn-combo-card {
        padding: 8px 6px !important;
        border-radius: 10px !important;
        font-size: 0.76rem !important;
        min-width: 0 !important;
    }
    .btn-combo-card .fs-6 {
        font-size: 0.76rem !important;
    }
    .combo-badge {
        font-size: 0.64rem !important;
        padding: 2px 6px !important;
    }
    .tabs-header-wrap {
        display: flex !important;
        flex-wrap: nowrap !important;
        gap: 4px !important;
        overflow-x: auto !important;
        margin-bottom: 10px !important;
    }
    .record-tab-btn {
        padding: 6px 8px !important;
        font-size: 0.72rem !important;
        white-space: nowrap !important;
        flex: 1 1 auto !important;
    }
    .table-dark-custom th,
    .table-dark-custom td {
        padding: 6px 5px !important;
        font-size: 0.72rem !important;
        white-space: nowrap !important;
    }
    .wallet-hero-box {
        padding: 10px 12px !important;
        border-radius: 12px !important;
    }
    .wallet-hero-box .fs-2 {
        font-size: 1.35rem !important;
    }
    .contract-pill {
        padding: 6px 6px !important;
        font-size: 0.76rem !important;
        flex: 1 1 0 !important;
        text-align: center !important;
    }
    .qty-btn {
        width: 34px !important;
        height: 34px !important;
        font-size: 0.82rem !important;
    }
}
@media (max-width: 400px) {
    .num-ball-btn, .number-btn {
        width: 34px !important;
        height: 34px !important;
        font-size: 0.82rem !important;
    }
    .btn-color-bet, .color-btn {
        font-size: 0.7rem !important;
        padding: 6px 3px !important;
    }
}`;
