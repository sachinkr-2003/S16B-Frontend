export const CRICKET_CSS = `/* Cricket Arena Luxury Dark Theme */
.cricket-hub-wrapper {
    color: #f1f5f9;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
}

.cricket-hero-banner {
    background: radial-gradient(circle at 80% 20%, rgba(34, 197, 94, 0.25), transparent 45%),
                radial-gradient(circle at 10% 80%, rgba(56, 189, 248, 0.2), transparent 40%),
                linear-gradient(135deg, #09131e 0%, #0d1b2a 50%, #06101c 100%);
    border: 1px solid rgba(34, 197, 94, 0.3);
    border-radius: 20px;
    padding: 24px;
    position: relative;
    overflow: hidden;
    box-shadow: 0 16px 40px rgba(0, 0, 0, 0.5);
}

.cricket-hero-banner::after {
    content: '';
    position: absolute;
    top: 0; right: 0; bottom: 0; left: 0;
    background-image: 
        linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px);
    background-size: 28px 28px;
    pointer-events: none;
}

/* Live radar pulse */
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

/* Match Card */
.match-card {
    background: #0f172a;
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 16px;
    padding: 16px;
    transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
    position: relative;
}

.match-card:hover {
    transform: translateY(-2px);
    border-color: rgba(34, 197, 94, 0.4);
    box-shadow: 0 12px 28px rgba(0, 0, 0, 0.45);
}

.match-card.is-live {
    border-left: 4px solid #22c55e;
}

/* Ball Badges */
.ball-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 26px;
    height: 26px;
    border-radius: 50%;
    font-size: 0.75rem;
    font-weight: 700;
    font-family: monospace;
}

.ball-dot { background: #334155; color: #94a3b8; }
.ball-run { background: #1e293b; color: #f8fafc; border: 1px solid #475569; }
.ball-four { background: #15803d; color: #ffffff; box-shadow: 0 2px 6px rgba(21, 128, 61, 0.4); }
.ball-six { background: #7e22ce; color: #ffffff; box-shadow: 0 2px 6px rgba(126, 34, 206, 0.4); }
.ball-wicket { background: #dc2626; color: #ffffff; animation: bounce 1s infinite alternate; }

/* Odds Back and Lay Buttons */
.odds-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-width: 68px;
    height: 48px;
    border-radius: 8px;
    border: none;
    cursor: pointer;
    transition: all 0.15s ease-in-out;
    padding: 4px 8px;
}

.odds-btn:active {
    transform: scale(0.96);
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
    font-size: 0.95rem;
    font-weight: 800;
    line-height: 1.1;
}

.odds-vol {
    font-size: 0.65rem;
    font-weight: 600;
    opacity: 0.75;
}

/* Bet Slip Modal & Panel */
.bet-slip-card {
    background: #1e293b;
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 16px;
    box-shadow: 0 20px 45px rgba(0, 0, 0, 0.6);
}

.bet-chip-btn {
    background: #334155;
    color: #f8fafc;
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 8px;
    padding: 6px 12px;
    font-size: 0.8rem;
    font-weight: 700;
    transition: all 0.15s ease;
}

.bet-chip-btn:hover {
    background: #475569;
    color: #ffffff;
}

.nav-pills-sports .nav-link {
    color: #94a3b8;
    background: #0f172a;
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 30px;
    padding: 8px 18px;
    font-weight: 700;
    font-size: 0.85rem;
    margin-right: 8px;
}

.nav-pills-sports .nav-link.active {
    color: #ffffff;
    background: #16a34a;
    border-color: #22c55e;
    box-shadow: 0 4px 14px rgba(22, 163, 74, 0.35);
}`;
