export const LOTTERY_CSS = `/* 2-Digit Lottery Dedicated Arena Styles */
.lottery-hero-nav {
    background: linear-gradient(135deg, #09192f 0%, #0e2a50 50%, #153965 100%);
    border-radius: 20px;
    padding: 16px 24px;
    color: #fff;
    border: 1px solid rgba(56, 189, 248, 0.2);
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
}

/* Today's Hourly Slots Schedule Board */
.slots-board-card {
    background: #ffffff;
    border-radius: 20px;
    border: 1px solid #e2e8f0;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
    overflow: hidden;
}
.slots-board-header {
    background: #f8fafc;
    border-bottom: 1px solid #e2e8f0;
    padding: 16px 20px;
}

.slot-cell-card {
    border: 1px solid #e2e8f0;
    border-radius: 14px;
    padding: 14px 12px;
    text-align: center;
    background: #ffffff;
    transition: all 0.25s ease;
    position: relative;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
}
.slot-cell-card:hover {
    transform: translateY(-3px);
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.08);
    border-color: #38bdf8;
}
.slot-cell-card.slot-active {
    border: 2px solid #0284c7;
    background: linear-gradient(180deg, #f0f9ff 0%, #e0f2fe 100%);
    box-shadow: 0 8px 24px rgba(2, 132, 199, 0.2);
}
.slot-cell-card.slot-completed {
    background: #fafafa;
    border-color: #e5e7eb;
}

.slot-time-title {
    font-size: 1.05rem;
    font-weight: 800;
    font-family: 'JetBrains Mono', monospace;
    color: #0f172a;
}
.slot-active .slot-time-title {
    color: #0369a1;
}

.slot-status-pill {
    font-size: 0.72rem;
    font-weight: 700;
    padding: 3px 8px;
    border-radius: 50px;
    display: inline-block;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

/* Slot Preview Numbers Pill Strip */
.slot-preview-nums {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 3px;
    flex-wrap: wrap;
    margin: 6px 0;
}
.slot-mini-num {
    background: #0f172a;
    color: #fff;
    font-family: 'JetBrains Mono', monospace;
    font-weight: 800;
    font-size: 0.72rem;
    padding: 2px 5px;
    border-radius: 4px;
}

/* Other Games Fast Switch Banner */
.arena-switch-bar {
    background: #f1f5f9;
    border-radius: 16px;
    padding: 10px 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px;
}
@media (max-width: 768px) {
    .main-wrapper { padding-top: 6px !important; padding-bottom: 40px !important; }
    .lottery-hero-nav { padding: 8px 10px !important; margin-bottom: 8px !important; border-radius: 12px !important; }
    .hero-live-card { padding: 12px 10px !important; margin-bottom: 8px !important; border-radius: 14px !important; }
    .hero-title-main { font-size: 1.25rem !important; margin-bottom: 4px !important; }
    .hero-subtitle-desc { display: none !important; }
    .lottery-grid-10 { gap: 4px !important; margin-top: 8px !important; }
    .number-box-lg { padding: 6px 2px !important; min-width: 0 !important; }
    .number-val { font-size: 1.2rem !important; }
}`;
