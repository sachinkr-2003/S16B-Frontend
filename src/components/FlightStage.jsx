import { useEffect, useRef } from 'react';
import { Plane, Trophy } from 'lucide-react';

const TOTAL_STARS = 65;

export default function FlightStage({
  gameState,
  currentMultiplier,
  crashMultiplier,
  flightElapsedSeconds,
  remainingBettingSeconds,
  bettingDuration,
  remainingCooldownSeconds,
  winBanner,
  isShaking,
}) {
  const canvasRef = useRef(null);
  const stateRef = useRef({
    gameState,
    currentMultiplier,
    flightElapsedSeconds,
  });
  const animStateRef = useRef({
    planeAnimTime: 0,
    lastPlaneX: 60,
    lastPlaneY: 280,
    flameParticles: [],
    explosionParticles: [],
    stars: Array.from({ length: TOTAL_STARS }, () => ({
      x: Math.random() * 1200,
      y: Math.random() * 450,
      size: Math.random() * 1.8 + 0.6,
      speed: Math.random() * 1.5 + 0.5,
      alpha: Math.random() * 0.7 + 0.3,
    })),
    prevState: gameState,
  });

  useEffect(() => {
    stateRef.current = {
      gameState,
      currentMultiplier,
      flightElapsedSeconds,
    };

    const anim = animStateRef.current;
    if (anim.prevState !== 'crashed' && gameState === 'crashed') {
      const colors = ['#f43f5e', '#f97316', '#fbbf24', '#ffffff', '#e11d48'];
      anim.explosionParticles = Array.from({ length: 45 }, () => {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 8 + 2;
        return {
          x: anim.lastPlaneX,
          y: anim.lastPlaneY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: colors[Math.floor(Math.random() * colors.length)],
          size: Math.random() * 4 + 2,
          alpha: 1.0,
          decay: Math.random() * 0.04 + 0.02,
        };
      });
    }
    if (gameState === 'betting') {
      anim.flameParticles = [];
    }
    anim.prevState = gameState;
  }, [gameState, currentMultiplier, flightElapsedSeconds]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    let rafId = null;

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const drawAirplane = (x, y, planeAnimTime) => {
      ctx.save();
      ctx.translate(x, y);
      const angle = -0.26 - Math.sin(planeAnimTime * 3) * 0.04;
      ctx.rotate(angle);
      ctx.shadowColor = 'rgba(225, 29, 72, 0.85)';
      ctx.shadowBlur = 18;

      const bodyGrad = ctx.createLinearGradient(-26, -5, 26, 5);
      bodyGrad.addColorStop(0, '#be123c');
      bodyGrad.addColorStop(0.5, '#f43f5e');
      bodyGrad.addColorStop(1, '#e11d48');

      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.moveTo(-26, 0);
      ctx.lineTo(16, -5);
      ctx.lineTo(26, 0);
      ctx.lineTo(16, 5);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(186, 230, 253, 0.85)';
      ctx.beginPath();
      ctx.moveTo(3, -3);
      ctx.lineTo(15, -2);
      ctx.lineTo(18, 0);
      ctx.lineTo(6, 0);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#be123c';
      ctx.beginPath();
      ctx.moveTo(-6, 0);
      ctx.lineTo(-14, -24);
      ctx.lineTo(2, -24);
      ctx.lineTo(8, 0);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(-6, 0);
      ctx.lineTo(-14, 20);
      ctx.lineTo(2, 20);
      ctx.lineTo(8, 0);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.arc(-13, -24, 2.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(-13, 20, 2.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fda4af';
      ctx.beginPath();
      ctx.moveTo(-24, 0);
      ctx.lineTo(-30, -14);
      ctx.lineTo(-20, -14);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(254, 240, 138, 0.95)';
      ctx.beginPath();
      ctx.arc(-26, 0, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.lineWidth = 1.5;
      const propRadius = 8 + Math.sin(planeAnimTime * 35) * 1.5;
      ctx.beginPath();
      ctx.arc(26, 0, propRadius, -Math.PI / 3, Math.PI / 3);
      ctx.stroke();

      ctx.restore();
    };

    const renderFrame = () => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      const { gameState: gs, currentMultiplier: cm, flightElapsedSeconds: fes } = stateRef.current;
      const anim = animStateRef.current;

      ctx.clearRect(0, 0, w, h);

      // 1. Atmosphere starfield
      const speedFactor = gs === 'flying' ? 1.5 + Math.min(8.0, cm * 0.35) : 0.6;
      ctx.save();
      for (let i = 0; i < anim.stars.length; i += 1) {
        const p = anim.stars[i];
        p.x -= p.speed * speedFactor;
        if (p.x < -20) {
          p.x = w + Math.random() * 20;
          p.y = Math.random() * h;
        }
        ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha})`;
        if (gs === 'flying' && speedFactor > 2.5) {
          ctx.strokeStyle = `rgba(255, 255, 255, ${p.alpha * 0.7})`;
          ctx.lineWidth = p.size;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.speed * speedFactor * 1.8, p.y);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      // 2. Radar Grid
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.lineWidth = 1;
      const numLinesX = 7;
      const numLinesY = 5;
      for (let i = 1; i <= numLinesX; i += 1) {
        const x = (w / (numLinesX + 1)) * i;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h - 25);
        ctx.stroke();
        ctx.fillStyle = 'rgba(148, 163, 184, 0.4)';
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.fillText(`${i * 3}s`, x - 8, h - 10);
      }
      const marks = ['1.2x', '1.5x', '2.0x', '5.0x', '10.0x'];
      for (let j = 1; j <= numLinesY; j += 1) {
        const y = (h / (numLinesY + 1)) * j;
        ctx.beginPath();
        ctx.moveTo(35, y);
        ctx.lineTo(w, y);
        ctx.stroke();
        ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.fillText(marks[numLinesY - j] || `${j}x`, 6, y + 3);
      }
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.beginPath();
      ctx.moveTo(35, 0);
      ctx.lineTo(35, h - 25);
      ctx.lineTo(w, h - 25);
      ctx.stroke();
      ctx.restore();

      // 3. Flying / Runway state
      if (gs === 'flying') {
        anim.planeAnimTime += 0.016;
        const startX = 40;
        const startY = h - 35;
        const progress = Math.min(1.0, fes / 18.0);
        const endX = startX + (w - startX - 75) * Math.min(1.0, 0.2 + progress * 0.8);
        const endY = startY - (h - 95) * Math.min(1.0, 0.15 + Math.pow(progress, 0.82) * 0.85);
        anim.lastPlaneX = endX;
        anim.lastPlaneY = endY;

        const cpX = startX + (endX - startX) * 0.42;
        const cpY = startY - 8;

        let primaryColor = '#38bdf8';
        let glowColor = 'rgba(56, 189, 248, 0.55)';
        if (cm >= 10.0) {
          primaryColor = '#fbbf24';
          glowColor = 'rgba(245, 158, 11, 0.75)';
        } else if (cm >= 2.0) {
          primaryColor = '#d946ef';
          glowColor = 'rgba(217, 70, 239, 0.65)';
        }

        const fillGrad = ctx.createLinearGradient(0, endY, 0, startY);
        fillGrad.addColorStop(0, glowColor);
        fillGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.quadraticCurveTo(cpX, cpY, endX, endY);
        ctx.lineTo(endX, startY);
        ctx.closePath();
        ctx.fillStyle = fillGrad;
        ctx.fill();

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.quadraticCurveTo(cpX, cpY, endX, endY);
        ctx.strokeStyle = glowColor;
        ctx.lineWidth = 8;
        ctx.shadowColor = primaryColor;
        ctx.shadowBlur = 18;
        ctx.stroke();

        ctx.lineWidth = 3.5;
        ctx.strokeStyle = primaryColor;
        ctx.shadowBlur = 0;
        ctx.stroke();
        ctx.restore();

        // Emit flames
        for (let i = 0; i < 3; i += 1) {
          anim.flameParticles.push({
            x: endX - 24,
            y: endY + 3 + (Math.random() - 0.5) * 6,
            vx: -(Math.random() * 4 + 3.5) * (1 + Math.min(2.0, cm * 0.12)),
            vy: (Math.random() - 0.5) * 2,
            size: Math.random() * 4 + 3,
            life: 1.0,
            decay: Math.random() * 0.07 + 0.05,
          });
        }

        ctx.save();
        for (let i = anim.flameParticles.length - 1; i >= 0; i -= 1) {
          const fp = anim.flameParticles[i];
          fp.x += fp.vx;
          fp.y += fp.vy;
          fp.life -= fp.decay;
          if (fp.life <= 0) {
            anim.flameParticles.splice(i, 1);
            continue;
          }
          let color = `rgba(249, 115, 22, ${fp.life * 0.75})`;
          if (fp.life > 0.7) color = `rgba(255, 255, 255, ${fp.life})`;
          else if (fp.life > 0.4) color = `rgba(254, 240, 138, ${fp.life * 0.9})`;
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(fp.x, fp.y, fp.size * fp.life, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        drawAirplane(endX, endY, anim.planeAnimTime);
      } else if (gs === 'betting') {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.lineWidth = 2;
        ctx.setLineDash([14, 10]);
        ctx.beginPath();
        ctx.moveTo(35, h - 35);
        ctx.lineTo(w - 30, h - 35);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
        drawAirplane(70, h - 45, 0);
      }

      // 4. Explosion particles
      if (anim.explosionParticles.length > 0) {
        ctx.save();
        for (let i = anim.explosionParticles.length - 1; i >= 0; i -= 1) {
          const ep = anim.explosionParticles[i];
          ep.x += ep.vx;
          ep.y += ep.vy;
          ep.vy += 0.12;
          ep.alpha -= ep.decay;
          if (ep.alpha <= 0) {
            anim.explosionParticles.splice(i, 1);
            continue;
          }
          ctx.fillStyle = ep.color;
          ctx.globalAlpha = ep.alpha;
          ctx.beginPath();
          ctx.arc(ep.x, ep.y, ep.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1.0;
        ctx.restore();
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, []);

  const multTierClass =
    currentMultiplier >= 10.0
      ? 'mult-tier-high'
      : currentMultiplier >= 2.0
        ? 'mult-tier-mid'
        : '';

  const progressPct = Math.min(
    100,
    Math.max(0, (remainingBettingSeconds / Math.max(1, bettingDuration || 7)) * 100)
  );

  return (
    <div className={`flight-stage-card mb-3 ${isShaking ? 'shake' : ''}`}>
      <canvas id="flightCanvas" ref={canvasRef} />

      {winBanner && (
        <div className="win-celebration-banner">
          <div className="d-flex align-items-center gap-3">
            <div className="win-banner-icon">
              <i className="fa-solid fa-trophy"></i>
            </div>
            <div>
              <div className="win-banner-sub">Cashout Successful</div>
              <div className="win-banner-amount">+₹{Number(winBanner.amount).toFixed(2)}</div>
            </div>
            <div className="win-banner-mult-badge">@ {Number(winBanner.multiplier).toFixed(2)}x</div>
          </div>
        </div>
      )}

      <div className="canvas-center-overlay">
        {gameState === 'flying' && (
          <div className={`live-multiplier-text ${multTierClass}`}>
            {Number(currentMultiplier).toFixed(2)}x
          </div>
        )}

        {gameState === 'crashed' && (
          <div>
            <div className="flew-away-text">FLEW AWAY!</div>
            <div className="text-light fw-bold mt-1 fs-5">
              CRASHED AT{' '}
              <span className="text-danger font-monospace fs-3">
                {Number(crashMultiplier || currentMultiplier).toFixed(2)}x
              </span>
            </div>
            <div className="text-warning small mt-2 fw-semibold">
              Next round in {Math.max(0.1, Number(remainingCooldownSeconds || 3)).toFixed(1)}s...
            </div>
          </div>
        )}

        {gameState === 'betting' && (
          <div className="waiting-countdown-box">
            <div className="d-flex align-items-center justify-content-center gap-2 mb-1">
              <i className="fa-solid fa-plane-up text-danger fs-5 fa-beat"></i>
              <span className="text-light fw-bold text-uppercase small" style={{ letterSpacing: '1.5px' }}>
                NEXT ROUND IN
              </span>
            </div>
            <div className="text-warning font-monospace fw-bold" id="countdownDigits" style={{ fontSize: '3rem', lineHeight: 1 }}>
              {Math.max(0, Number(remainingBettingSeconds || 0)).toFixed(1)}s
            </div>
            <div className="progress-bar-takeoff">
              <div className="progress-bar-fill" style={{ width: `${progressPct}%` }} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
