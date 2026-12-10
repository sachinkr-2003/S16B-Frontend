export const REFERRAL_CSS = `.referral-hero-card {
    background: linear-gradient(135deg, #0b1a30 0%, #0d274c 50%, #153b6d 100%);
    border: 1px solid rgba(245, 158, 11, 0.3);
    border-radius: 20px;
    box-shadow: 0 12px 35px rgba(0, 0, 0, 0.35);
    position: relative;
    overflow: hidden;
}
.referral-hero-card::before {
    content: "";
    position: absolute;
    top: -60px;
    right: -60px;
    width: 220px;
    height: 220px;
    background: radial-gradient(circle, rgba(245, 158, 11, 0.25) 0%, transparent 70%);
    border-radius: 50%;
    pointer-events: none;
}
.referral-code-box {
    background: rgba(15, 23, 42, 0.85);
    border: 2px dashed rgba(245, 158, 11, 0.6);
    border-radius: 14px;
    padding: 12px 20px;
    display: inline-flex;
    align-items: center;
    gap: 16px;
}
.referral-code-text {
    font-family: 'Courier New', Courier, monospace;
    font-size: 1.65rem;
    font-weight: 900;
    letter-spacing: 3px;
    color: #fbbf24;
    text-shadow: 0 0 12px rgba(251, 191, 36, 0.5);
}
.stat-card-referral {
    background: #0d1e38;
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 16px;
    padding: 20px;
    transition: transform 0.2s, box-shadow 0.2s;
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.25);
}
.stat-card-referral:hover {
    transform: translateY(-3px);
    border-color: rgba(245, 158, 11, 0.4);
    box-shadow: 0 10px 25px rgba(245, 158, 11, 0.15);
}
.stat-icon-wrapper {
    width: 48px;
    height: 48px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.4rem;
}
.how-it-works-step {
    background: rgba(15, 23, 42, 0.6);
    border: 1px solid rgba(255, 255, 255, 0.07);
    border-radius: 14px;
    padding: 18px;
    height: 100%;
    position: relative;
}
.step-number-pill {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    background: linear-gradient(135deg, #f59e0b, #d97706);
    color: #fff;
    font-weight: 800;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 0.9rem;
    margin-bottom: 10px;
}
.referral-table {
    color: #ffffff;
}
.referral-table thead th {
    background: #0b1a30;
    color: #ffffff;
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 1px;
    border-bottom: 2px solid rgba(255, 255, 255, 0.15);
    padding: 14px 16px;
}
.referral-table tbody td {
    background: #071224;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    padding: 14px 16px;
    vertical-align: middle;
    font-size: 0.88rem;
    color: #ffffff;
}
.referral-table tbody tr:hover td {
    background: #0d2242;
}
/* White text across all cards */
.stat-card-referral,
.how-it-works-step,
.referral-hero-card {
    color: #ffffff;
}
.stat-card-referral .card-subtext,
.stat-card-referral .card-label,
.how-it-works-step p,
.referral-hero-card .hero-desc,
.referral-hero-card .text-muted,
.stat-card-referral .text-muted,
.how-it-works-step .text-muted,
.card .text-muted,
.referral-table .text-muted {
    color: #ffffff !important;
}
.btn-copy-code {
    background: linear-gradient(135deg, #f59e0b, #d97706);
    color: #fff;
    font-weight: 700;
    border: none;
    border-radius: 10px;
    padding: 8px 18px;
    transition: all 0.2s;
}
.btn-copy-code:hover {
    background: linear-gradient(135deg, #fbbf24, #b45309);
    color: #fff;
    transform: scale(1.03);
}`;
