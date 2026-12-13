import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LOBBY_CSS } from '../styles/lobbyCss';
import { apiFetch } from '../utils/api';

const HERO_SLIDES = [
  { mode: 'aviator', title: 'Aviator Crash', payout: 'UP TO 1,000X', players: '5,840+ Flying', route: '/aviator', label: 'Aviator', icon: 'fa-plane-departure', iconClass: 'text-danger' },
  { mode: 'wingo', title: 'WinGo 30s', payout: 'UP TO 9X', players: '3,890+ Betting', route: '/wingo', label: 'WinGo 30s', icon: 'fa-gamepad', iconClass: 'text-info' },
  { mode: 'mines', title: 'Mines 5x5', payout: 'UP TO 100X', players: '2,490+ Digging', route: '/mines', label: 'Mines 5x5', icon: 'fa-bomb', iconClass: 'text-success' },
  { mode: 'vortex', title: 'Vortex Wheel', payout: 'UP TO 200X', players: '2,640+ Spinning', route: '/vortex', label: 'Vortex', icon: 'fa-arrows-spin', iconClass: 'text-warning' },
];

const INITIAL_GAMES = [
  {
    id: 'lottery',
    code: 'lottery',
    title: '2-Digit Lottery',
    subtitle: 'Hourly slot draws (XA–XJ) with 90X payout',
    category: 'lottery',
    category_name: 'Lottery & Slots',
    route: '/lottery',
    badge: 'LIVE NOW',
    badge_class: 'bg-success',
    payout: '90X Payout',
    active_players: 2680,
    status: 'active',
    icon: 'fa-dice',
    bg_gradient: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
    accent_color: '#38bdf8',
    tags: ['Hourly Draws', '90X Jackpot'],
  },
  {
    id: 'wingo',
    code: 'wingo',
    title: 'WinGo Color Game',
    subtitle: '30s, 1m, 3m, 5m • Colors, Numbers & Big/Small',
    category: 'lottery',
    category_name: 'Lottery & Slots',
    route: '/wingo',
    badge: '🔥 HOT LIVE',
    badge_class: 'bg-danger',
    payout: 'Up to 9X',
    active_players: 3890,
    status: 'active',
    icon: 'fa-gamepad',
    bg_gradient: 'linear-gradient(135deg, #ec4899 0%, #8b5cf6 100%)',
    accent_color: '#f472b6',
    tags: ['30s Rounds', '9X Multipliers'],
  },
  {
    id: 'andar_bahar',
    code: 'andar_bahar',
    title: 'Andar Bahar',
    subtitle: 'Classic Indian 50:50 Card Battle with Joker Card',
    category: 'casino',
    category_name: 'Cards & Casino',
    route: '/andar-bahar',
    badge: '🔥 LIVE CASINO',
    badge_class: 'bg-danger',
    payout: '1.95X Payout',
    active_players: 2410,
    status: 'active',
    icon: 'fa-diamond',
    bg_gradient: 'linear-gradient(135deg, #f59e0b 0%, #b45309 100%)',
    accent_color: '#fbbf24',
    tags: ['50:50 Cards', '1.95X Payout'],
  },
  {
    id: 'teen_patti',
    code: 'teen_patti',
    title: '20-20 Teen Patti',
    subtitle: 'Live 3-Card Battle • Player A vs B • 25s Fast Action',
    category: 'casino',
    category_name: 'Cards & Casino',
    route: '/teen-patti',
    badge: '🔥 LIVE CASINO',
    badge_class: 'bg-danger',
    payout: 'Up to 40X',
    active_players: 2850,
    status: 'active',
    icon: 'fa-heart',
    bg_gradient: 'linear-gradient(135deg, #059669 0%, #064e3b 100%)',
    accent_color: '#34d399',
    tags: ['Player A vs B', 'Up to 40X'],
  },
  {
    id: 'dragon_tiger',
    code: 'dragon_tiger',
    title: 'Dragon Tiger Live',
    subtitle: 'Dragon vs Tiger • Highest Card Wins • 25s High Speed Action',
    category: 'casino',
    category_name: 'Cards & Casino',
    route: '/dragon-tiger',
    badge: '🔥 NEW CASINO',
    badge_class: 'bg-danger',
    payout: 'Up to 50X',
    active_players: 3190,
    status: 'active',
    icon: 'fa-dragon',
    bg_gradient: 'linear-gradient(135deg, #b91c1c 0%, #1e1b4b 50%, #1d4ed8 100%)',
    accent_color: '#f59e0b',
    tags: ['Dragon vs Tiger', 'Suited Tie 50X'],
  },
  {
    id: 'roulette',
    code: 'roulette',
    title: 'European Roulette 36x',
    subtitle: 'Authentic European 37-Pocket Wheel • Straight-up 36X, Splits & Red/Black',
    category: 'casino',
    category_name: 'Cards & Casino',
    route: '/roulette',
    badge: '🔥 LIVE CASINO',
    badge_class: 'bg-danger',
    payout: 'Up to 36X',
    active_players: 3420,
    status: 'active',
    icon: 'fa-dharmachakra',
    bg_gradient: 'linear-gradient(135deg, #1e1b4b 0%, #064e3b 50%, #022c22 100%)',
    accent_color: '#10b981',
    tags: ['37 Pockets (0-36)', 'Straight 36X'],
  },
  {
    id: 'aviator',
    code: 'aviator',
    title: 'Aviator Crash',
    subtitle: 'Cash out before the plane flies away • Unlimited multiplier',
    category: 'crash',
    category_name: 'Crash & Arcade',
    route: '/aviator',
    badge: '🔥 LIVE NOW',
    badge_class: 'bg-danger',
    payout: 'Up to 1000X',
    active_players: 5840,
    status: 'active',
    icon: 'fa-plane-departure',
    bg_gradient: 'linear-gradient(135deg, #e11d48 0%, #991b1b 100%)',
    accent_color: '#fda4af',
    tags: ['Unlimited Mult.', 'Instant Cashout'],
  },
  {
    id: 'mines',
    code: 'mines',
    title: 'Mines 5x5 Arcade',
    subtitle: 'Uncover safe coins, dodge mines & cash out with huge multipliers',
    category: 'crash',
    category_name: 'Crash & Arcade',
    route: '/mines',
    badge: '🔥 NEW LIVE',
    badge_class: 'bg-success',
    payout: 'Dynamic Multiplier',
    active_players: 4150,
    status: 'active',
    icon: 'fa-bomb',
    bg_gradient: 'linear-gradient(135deg, #182346 0%, #0d152d 100%)',
    accent_color: '#fbbf24',
    tags: ['5x5 Minefield', 'Cashout Anytime'],
  },
  {
    id: 'vortex',
    code: 'vortex',
    title: 'Vortex Wheel',
    subtitle: '3 Concentric Rings • Level Up & Cash Out up to 200X',
    category: 'crash',
    category_name: 'Crash & Arcade',
    route: '/vortex',
    badge: '🔥 NEW 200X',
    badge_class: 'bg-info text-dark',
    payout: 'Up to 200X',
    active_players: 3240,
    status: 'active',
    icon: 'fa-arrows-spin',
    bg_gradient: 'linear-gradient(135deg, #091a28 0%, #033c4d 100%)',
    accent_color: '#38bdf8',
    tags: ['3 Ring Tiers', '200X Multiplier'],
  },
  {
    id: 'cricket',
    code: 'cricket',
    title: 'Cricket Live Exchange',
    subtitle: 'IPL, World Cup & T20 live ball-by-ball score & Back/Lay odds',
    category: 'sports',
    category_name: 'Sports & Racing',
    route: '/sports/cricket',
    badge: 'LIVE EXCHANGE',
    badge_class: 'bg-success',
    payout: 'Live Back & Lay',
    active_players: 2940,
    status: 'active',
    icon: 'fa-baseball-bat-ball',
    bg_gradient: 'linear-gradient(135deg, #0c4a6e 0%, #082f49 100%)',
    accent_color: '#38bdf8',
    tags: ['Live Ball-by-Ball', 'Back / Lay Odds', 'Session Markets'],
  },
  {
    id: 'horse_racing',
    code: 'horse_racing',
    title: 'Horse Racing Derby',
    subtitle: 'Live 60s rounds • 6 thoroughbreds • Real-time turf sprint & live odds',
    category: 'sports',
    category_name: 'Sports & Racing',
    route: '/horse-racing',
    badge: '🔥 NEW LIVE',
    badge_class: 'bg-success',
    payout: 'Up to 26X Odds',
    active_players: 3890,
    status: 'active',
    icon: 'fa-horse-head',
    bg_gradient: 'linear-gradient(135deg, #065f46 0%, #022c22 100%)',
    accent_color: '#34d399',
    tags: ['6 Thoroughbreds', '60s Photo Finish'],
  },
];

const HERO_RECENT_CHIPS = [
  { text: '14.82x', cls: 'm-gold' },
  { text: '2.45x', cls: 'm-blue' },
  { text: '6.18x', cls: 'm-purple' },
  { text: '1.34x', cls: 'm-blue' },
  { text: '42.10x', cls: 'm-pink' },
  { text: '1.92x', cls: 'm-blue' },
  { text: '8.40x', cls: 'm-purple' },
  { text: '21.55x', cls: 'm-gold' },
  { text: '3.05x', cls: 'm-blue' },
];

const MINE_GEM_CELLS = new Set([2, 6, 8, 12, 17, 21]);

export default function LobbyPage() {
  const { user, balance, siteConfig } = useAuth();
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentHeroSlide, setCurrentHeroSlide] = useState(0);
  const [livePlayersHud, setLivePlayersHud] = useState('14,820');
  const [livePoolHud, setLivePoolHud] = useState('18,45,200');
  const [wingoPeriod, setWingoPeriod] = useState('LIVE');
  const [wingoTimer, setWingoTimer] = useState('00:24');
  const wingoSecRef = useRef(24);
  const [recentWinners, setRecentWinners] = useState([]);
  const [nextGameTitle, setNextGameTitle] = useState('Andar Bahar');
  const [gameStatuses, setGameStatuses] = useState({});
  const [roundPlayersMap, setRoundPlayersMap] = useState({});

  const heroSlideRef = useRef(0);
  const heroProgressRef = useRef(null);
  const crashCanvasRef = useRef(null);
  const aviatorMultRef = useRef(null);
  const aviatorStateRef = useRef(null);
  const tickerScrollRef = useRef(null);
  const tickerBarRef = useRef(null);
  const touchStartXRef = useRef(0);

  useEffect(() => {
    heroSlideRef.current = currentHeroSlide;
  }, [currentHeroSlide]);

  useEffect(() => {
    let mounted = true;
    apiFetch('/api/lobby').then(({ ok, data }) => {
      if (!mounted || !ok || !data?.success) return;
      if (data.wingo_preview?.period_id) setWingoPeriod(data.wingo_preview.period_id);
      if (Number.isFinite(Number(data.wingo_preview?.remaining_seconds))) {
        const s = Math.max(0, Number(data.wingo_preview.remaining_seconds));
        wingoSecRef.current = s;
        setWingoTimer(`00:${String(s).padStart(2, '0')}`);
      }
      if (Array.isArray(data.recent_winners)) setRecentWinners(data.recent_winners);
      if (data.round_players && typeof data.round_players === 'object') {
        setRoundPlayersMap(data.round_players);
      }
      if (Array.isArray(data.games)) {
        const map = {};
        data.games.forEach((g) => {
          map[g.code] = g.active;
        });
        setGameStatuses(map);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const isGameActive = (code) => {
    if (Object.keys(gameStatuses).length > 0 && code in gameStatuses) return gameStatuses[code] !== false;
    if (siteConfig?.game_statuses && code in siteConfig.game_statuses) return siteConfig.game_statuses[code] !== false;
    return true;
  };

  // Hero slider auto-advance + progress line
  useEffect(() => {
    const INTERVAL = 3500;
    const bar = heroProgressRef.current;
    if (bar) {
      bar.style.transition = 'none';
      bar.style.width = '0%';
      void bar.offsetWidth;
      bar.style.transition = `width ${INTERVAL}ms linear`;
      bar.style.width = '100%';
    }
    const timer = setInterval(() => {
      if (!document.hidden) {
        setCurrentHeroSlide((prev) => (prev + 1) % HERO_SLIDES.length);
      }
    }, INTERVAL);
    return () => clearInterval(timer);
  }, [currentHeroSlide]);

  // Hero Aviator Canvas Curve Loop
  useEffect(() => {
    const canvas = crashCanvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    let progress = 0;
    let targetCrash = 4.65;
    let phase = 'flying';
    let pauseFrames = 0;
    let rafId = 0;

    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const renderLoop = () => {
      if (!document.hidden && heroSlideRef.current === 0) {
        const w = canvas.width;
        const h = canvas.height;
        ctx.clearRect(0, 0, w, h);

        const multEl = aviatorMultRef.current;
        const stateLabel = aviatorStateRef.current;

        if (phase === 'flying') {
          progress += 0.0055;
          const mult = 1 + Math.pow(progress * 2.15, 2.1);

          if (mult >= targetCrash) {
            phase = 'crashed';
            pauseFrames = 75;
            if (multEl) {
              multEl.textContent = `${targetCrash.toFixed(2)}x`;
              multEl.style.color = '#fb7185';
            }
            if (stateLabel) stateLabel.innerHTML = '<span style="color:#fb7185;">FLEW AWAY! NEXT ROUND...</span>';
          } else {
            if (multEl) {
              multEl.textContent = `${mult.toFixed(2)}x`;
              multEl.style.color = '#ffffff';
            }
            if (stateLabel) stateLabel.innerHTML = '<span class="live-radar-dot" style="width:6px;height:6px;"></span><span>FLIGHT IN PROGRESS</span>';
          }
        } else {
          pauseFrames -= 1;
          if (pauseFrames <= 0) {
            progress = 0;
            phase = 'flying';
            targetCrash = Number((1.65 + Math.random() * 6.8).toFixed(2));
          }
        }

        const padX = 24;
        const padY = 24;
        const maxW = Math.max(100, w - padX * 2);
        const maxH = Math.max(80, h - padY * 2);
        const tMax = Math.min(1, progress);

        if (tMax > 0.01) {
          const endX = padX + maxW * tMax;
          const endY = h - padY - maxH * Math.pow(tMax, 1.85);

          const areaGrad = ctx.createLinearGradient(0, endY, 0, h);
          areaGrad.addColorStop(0, phase === 'crashed' ? 'rgba(244, 63, 94, 0.28)' : 'rgba(225, 29, 72, 0.35)');
          areaGrad.addColorStop(1, 'rgba(225, 29, 72, 0.0)');

          ctx.beginPath();
          ctx.moveTo(padX, h - padY);
          for (let i = 0; i <= 40; i += 1) {
            const s = (i / 40) * tMax;
            ctx.lineTo(padX + maxW * s, h - padY - maxH * Math.pow(s, 1.85));
          }
          ctx.lineTo(endX, h - padY);
          ctx.closePath();
          ctx.fillStyle = areaGrad;
          ctx.fill();

          ctx.beginPath();
          ctx.moveTo(padX, h - padY);
          for (let i = 0; i <= 40; i += 1) {
            const s = (i / 40) * tMax;
            ctx.lineTo(padX + maxW * s, h - padY - maxH * Math.pow(s, 1.85));
          }
          ctx.strokeStyle = phase === 'crashed' ? '#fb7185' : '#f43f5e';
          ctx.lineWidth = 3.5;
          ctx.shadowColor = '#f43f5e';
          ctx.shadowBlur = 16;
          ctx.stroke();
          ctx.shadowBlur = 0;

          ctx.beginPath();
          ctx.arc(endX, endY, 6, 0, Math.PI * 2);
          ctx.fillStyle = '#fbbf24';
          ctx.shadowColor = '#fbbf24';
          ctx.shadowBlur = 18;
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }
      rafId = requestAnimationFrame(renderLoop);
    };

    rafId = requestAnimationFrame(renderLoop);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, []);

  // Mini HUD pool & WinGo countdown animations
  useEffect(() => {
    let poolVal = 1845200;
    const id = setInterval(() => {
      wingoSecRef.current = wingoSecRef.current <= 1 ? 30 : wingoSecRef.current - 1;
      setWingoTimer(`00:${String(wingoSecRef.current).padStart(2, '0')}`);
      poolVal += Math.floor(Math.random() * 650) + 150;
      setLivePoolHud(poolVal.toLocaleString('en-IN'));
      setLivePlayersHud((14800 + Math.floor(Math.random() * 95)).toLocaleString('en-IN'));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  // Infinite smooth marquee for Live Drops ticker
  useEffect(() => {
    const scrollContent = tickerScrollRef.current;
    const tickerBar = tickerBarRef.current;
    if (!scrollContent || !tickerBar) return undefined;

    const liveNames = [
      'Aarav', 'Rohit', 'Suresh', 'Priya', 'Ankit', 'Amit', 'Neha', 'Deepak',
      'Pooja', 'Sanjay', 'Kunal', 'Ajay', 'Sunita', 'Vishal', 'Ritu', 'Ravi',
      'Manish', 'Vikram', 'Rahul', 'Rajesh', 'Mohit', 'Karan', 'Gaurav', 'Vikas',
    ];
    const getRandomWinnerItem = () => {
      const n = liveNames[Math.floor(Math.random() * liveNames.length)] + '***' + (Math.floor(Math.random() * 9) + 1);
      const gens = [
        () => ({ game: `Aviator Crash (${(Math.random() * 28 + 1.8).toFixed(2)}x)`, amount: (Math.floor(Math.random() * 450) + 12) * 50 }),
        () => ({ game: 'WinGo 30s (Green 2X)', amount: (Math.floor(Math.random() * 280) + 8) * 50 }),
        () => ({ game: `Mines 5x5 (${Math.floor(Math.random() * 13) + 3} Gems)`, amount: (Math.floor(Math.random() * 380) + 15) * 50 }),
        () => ({ game: 'Vortex Wheel (12.50x)', amount: (Math.floor(Math.random() * 520) + 20) * 50 }),
        () => ({ game: 'Andar Bahar (2X)', amount: (Math.floor(Math.random() * 220) + 10) * 50 }),
      ];
      const res = gens[Math.floor(Math.random() * gens.length)]();
      return { user: n, game: res.game, amount: res.amount };
    };

    scrollContent.style.animation = 'none';
    let offset = 0;
    let isPaused = false;
    let rafId = 0;

    const onEnter = () => {
      isPaused = true;
    };
    const onLeave = () => {
      isPaused = false;
    };
    tickerBar.addEventListener('mouseenter', onEnter);
    tickerBar.addEventListener('mouseleave', onLeave);
    tickerBar.addEventListener('touchstart', onEnter, { passive: true });
    tickerBar.addEventListener('touchend', onLeave, { passive: true });

    const tick = () => {
      if (!isPaused && !document.hidden) {
        offset += 0.9;
        const first = scrollContent.firstElementChild;
        if (first) {
          const itemWidth = first.offsetWidth + 28;
          if (offset >= itemWidth) {
            offset -= itemWidth;
            scrollContent.removeChild(first);
            const w = getRandomWinnerItem();
            const div = document.createElement('div');
            div.className = 'ticker-item';
            div.innerHTML = `
              <span class="badge bg-dark border border-secondary text-light rounded-pill px-2 py-0 font-monospace" style="font-size: 0.72rem;">${w.user}</span>
              <span class="text-white-50">won</span>
              <span class="ticker-win-amt">+₹${Number(w.amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              <span class="text-white-50">on</span>
              <span class="badge rounded-pill px-2 py-0 text-white" style="font-size: 0.72rem; background: rgba(255, 255, 255, 0.15);">${w.game}</span>
              <span class="text-white-50 ms-2">&bull;</span>
            `;
            scrollContent.appendChild(div);
          }
        }
        scrollContent.style.transform = `translate3d(-${offset}px, 0, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      tickerBar.removeEventListener('mouseenter', onEnter);
      tickerBar.removeEventListener('mouseleave', onLeave);
      tickerBar.removeEventListener('touchstart', onEnter);
      tickerBar.removeEventListener('touchend', onLeave);
    };
  }, [recentWinners]);

  const games = INITIAL_GAMES.map((g) => {
    if (!isGameActive(g.code)) {
      return { ...g, status: 'inactive', badge: 'INACTIVE', badge_class: 'bg-secondary', active_players: 0, route: '#' };
    }
    const srvPlayers = Number(roundPlayersMap[g.code]);
    if (Number.isFinite(srvPlayers) && srvPlayers >= 2000 && srvPlayers <= 6000) {
      return { ...g, active_players: srvPlayers };
    }
    return g;
  });

  const categories = [
    { id: 'all', name: 'All Games', icon: 'fa-border-all', count: games.length },
    { id: 'lottery', name: 'Lottery & Slots', icon: 'fa-dice', count: games.filter((g) => g.category === 'lottery').length },
    { id: 'casino', name: 'Cards & Casino', icon: 'fa-diamond', count: games.filter((g) => g.category === 'casino').length },
    { id: 'crash', name: 'Crash & Arcade', icon: 'fa-plane-departure', count: games.filter((g) => g.category === 'crash').length },
    { id: 'sports', name: 'Sports & Racing', icon: 'fa-baseball-bat-ball', count: games.filter((g) => g.category === 'sports').length },
  ];

  const activeSlide = HERO_SLIDES[currentHeroSlide];
  const slideActive = isGameActive(activeSlide.mode);
  const supportEmail = siteConfig?.support_email || 'support@s16b.com';

  const q = searchQuery.trim().toLowerCase();
  const visibleGames = games.filter((g) => {
    const matchesCat = activeCategory === 'all' || g.category === activeCategory;
    const matchesQuery = !q || g.title.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  const stepHeroSlide = (delta) => {
    const total = HERO_SLIDES.length;
    setCurrentHeroSlide((prev) => ((prev + delta) % total + total) % total);
  };

  const openNextModal = (title) => {
    setNextGameTitle(title);
    if (window.bootstrap) {
      const el = document.getElementById('nextGameModal');
      if (el) new window.bootstrap.Modal(el).show();
    }
  };

  const fallbackWinners =
    recentWinners.length > 0
      ? recentWinners
      : [
          { player: 'Ra***7', game: 'Aviator', amount: 1250 },
          { player: 'An***2', game: 'WinGo', amount: 580 },
          { player: 'Vi***9', game: 'Mines', amount: 3400 },
          { player: 'Pr***4', game: 'Vortex', amount: 1950 },
          { player: 'Su***1', game: 'Roulette', amount: 890 },
          { player: 'Ka***8', game: 'Dragon Tiger', amount: 2400 },
        ];

  return (
    <div className="container-xl py-3 py-md-4">
      <h1 className="visually-hidden">S16B - Live Casino, Aviator Crash, WinGo Color, 2D Lottery &amp; Instant Arcade Games</h1>
      <style>{LOBBY_CSS}</style>

      {/* 1. INTERACTIVE GAME CONSOLE HERO */}
      <div className="game-console-hero mb-4">
        <div className="row g-0">
          <div className="col-12">
            <div className="arena-stage-shell">
              {/* Console Top HUD */}
              <div className="arena-hud-topbar">
                <div className="d-flex align-items-center gap-2">
                  <span className="hud-brand-pill">
                    <span className="live-radar-dot" style={{ width: '7px', height: '7px' }}></span>
                    <span>S16B ARENA</span>
                  </span>
                  <span className="text-white-50 font-monospace d-none d-sm-inline" style={{ fontSize: '0.72rem' }}>
                    <i className="fa-solid fa-users text-info me-1"></i>
                    <span>{livePlayersHud}</span> IN-GAME
                  </span>
                </div>

                <div className="hud-jackpot-pill">
                  <i className="fa-solid fa-trophy"></i>
                  <span>POOL: ₹{livePoolHud}</span>
                </div>
              </div>

              {/* Game Stage Mode Tabs */}
              <div className="stage-mode-tabs">
                {HERO_SLIDES.map((s, idx) => (
                  <button
                    key={s.mode}
                    type="button"
                    className={`stage-tab-btn ${currentHeroSlide === idx ? 'active' : ''} ${!isGameActive(s.mode) ? 'opacity-50' : ''}`}
                    data-mode={s.mode}
                    onClick={() => setCurrentHeroSlide(idx)}
                  >
                    <i className={`fa-solid ${s.icon} ${s.iconClass}`}></i>
                    <span>{s.label}</span>
                  </button>
                ))}
              </div>

              {/* Recent Multipliers History Strip */}
              <div className="crash-history-strip">
                <span className="text-white-50 font-monospace fw-bold me-1" style={{ fontSize: '0.66rem', letterSpacing: '0.6px' }}>
                  RECENT:
                </span>
                {HERO_RECENT_CHIPS.map((c, idx) => (
                  <span key={idx} className={`mult-chip ${c.cls}`}>
                    {c.text}
                  </span>
                ))}
              </div>

              {/* Main Interactive 4-Game Slider Viewport */}
              <div
                className="arena-viewport"
                id="heroArenaViewport"
                onTouchStart={(e) => {
                  touchStartXRef.current = e.changedTouches[0]?.screenX || 0;
                }}
                onTouchEnd={(e) => {
                  const dx = (e.changedTouches[0]?.screenX || 0) - touchStartXRef.current;
                  if (Math.abs(dx) > 40) stepHeroSlide(dx < 0 ? 1 : -1);
                }}
              >
                <button type="button" className="slider-nav-btn prev" onClick={() => stepHeroSlide(-1)} aria-label="Previous Game">
                  <i className="fa-solid fa-chevron-left"></i>
                </button>
                <button type="button" className="slider-nav-btn next" onClick={() => stepHeroSlide(1)} aria-label="Next Game">
                  <i className="fa-solid fa-chevron-right"></i>
                </button>

                <div className="hero-slider-track" style={{ transform: `translate3d(-${currentHeroSlide * 100}%, 0, 0)` }}>
                  {/* Slide 0: Aviator Live Radar Canvas */}
                  <div className="hero-slide slide-aviator">
                    <canvas id="heroCrashCanvas" ref={crashCanvasRef}></canvas>
                    <div className="viewport-overlay-hud">
                      <div className="stage-status-label" ref={aviatorStateRef}>
                        <span className="live-radar-dot" style={{ width: '6px', height: '6px' }}></span>
                        <span>FLIGHT IN PROGRESS</span>
                      </div>
                      <div className="stage-big-multiplier" ref={aviatorMultRef}>
                        1.00x
                      </div>
                      <div className="stage-sub-caption">AUTO CASHOUT READY &bull; S16B LIVE</div>
                    </div>
                  </div>

                  {/* Slide 1: WinGo 30s Live Preview */}
                  <div className="hero-slide slide-wingo">
                    <div className="stage-preview-panel">
                      <div className="stage-status-label">
                        <span className="live-radar-dot" style={{ width: '6px', height: '6px' }}></span>
                        <span>WINGO 30s ROUND • #{wingoPeriod}</span>
                      </div>
                      <div className="wingo-orbs-row">
                        <div className="wingo-orb orb-green">2X</div>
                        <div className="wingo-orb orb-violet">4.5X</div>
                        <div className="wingo-orb orb-red">9X</div>
                      </div>
                      <div className="stage-sub-caption text-info">
                        NEXT DRAW IN <span className="text-warning font-monospace">{wingoTimer}</span> &bull; COLOR &amp; NUMBER JACKPOT
                      </div>
                    </div>
                  </div>

                  {/* Slide 2: Mines 5x5 Live Grid Preview */}
                  <div className="hero-slide slide-mines">
                    <div className="stage-preview-panel">
                      <div className="d-flex align-items-center gap-3 gap-sm-4 flex-wrap justify-content-center">
                        <div className="mini-mines-grid">
                          {Array.from({ length: 25 }).map((_, c) => (
                            <div key={c} className={`mini-mine-cell ${MINE_GEM_CELLS.has(c) ? 'is-gem' : ''}`}>
                              {MINE_GEM_CELLS.has(c) ? (
                                <i className="fa-solid fa-gem"></i>
                              ) : (
                                <i className="fa-solid fa-question text-white-50" style={{ fontSize: '0.65rem' }}></i>
                              )}
                            </div>
                          ))}
                        </div>
                        <div className="text-start">
                          <div className="stage-status-label mb-2">
                            <span className="live-radar-dot" style={{ width: '6px', height: '6px' }}></span>
                            <span>MINES 5X5 ARENA</span>
                          </div>
                          <div className="fw-black text-success font-monospace" style={{ fontSize: '2rem', lineHeight: 1 }}>
                            4.85x
                          </div>
                          <div className="small text-white-50 mt-1">Tap tiles, dodge mines, cashout anytime!</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Slide 3: Vortex Wheel Live Preview */}
                  <div className="hero-slide slide-vortex">
                    <div className="stage-preview-panel">
                      <div className="d-flex align-items-center gap-3 gap-sm-4 flex-wrap justify-content-center">
                        <div className="vortex-ring-box">
                          <div className="vortex-ring-inner">
                            <span className="text-info fw-bold" style={{ fontSize: '0.65rem', letterSpacing: '1px' }}>
                              BOOST
                            </span>
                            <span className="fw-black text-white font-monospace" style={{ fontSize: '1.4rem' }}>
                              200X
                            </span>
                          </div>
                        </div>
                        <div className="text-start">
                          <div className="stage-status-label mb-2">
                            <span className="live-radar-dot" style={{ width: '6px', height: '6px' }}></span>
                            <span>VORTEX ELEMENTAL WHEEL</span>
                          </div>
                          <div className="fw-bold text-white fs-5">Spin Fire, Water &amp; Earth Rings</div>
                          <div className="small text-info mt-1 font-monospace">Part-Cashout &bull; Instant Bonus Rings</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Slider Dots */}
                <div className="slider-dots-bar" aria-label="Game Slider Indicators">
                  {HERO_SLIDES.map((s, idx) => (
                    <button
                      key={s.mode}
                      type="button"
                      className={`slider-dot ${currentHeroSlide === idx ? 'active' : ''}`}
                      onClick={() => setCurrentHeroSlide(idx)}
                      aria-label={s.label}
                    ></button>
                  ))}
                </div>
                <div className="slider-progress-line" ref={heroProgressRef}></div>
              </div>

              {/* Bottom In-Game Control Deck */}
              <div className="arena-control-deck">
                <div>
                  <div className="d-flex align-items-center gap-2">
                    <span className="fw-bold text-white fs-6">{activeSlide.title}</span>
                    <span className="badge bg-warning text-dark rounded-pill fw-bold" style={{ fontSize: '0.66rem' }}>
                      {activeSlide.payout}
                    </span>
                  </div>
                  <div className="text-white-50 font-monospace" style={{ fontSize: '0.72rem' }}>
                    <span className="live-radar-dot me-1" style={{ width: '6px', height: '6px' }}></span>
                    <span>{activeSlide.players}</span>
                  </div>
                </div>

                <div className="d-flex align-items-center gap-2 flex-wrap">
                  {user ? (
                    <Link to="/wallet/deposit" className="btn-arcade-wallet">
                      <i className="fa-solid fa-wallet"></i>
                      <span>₹{Number(balance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                      <span className="badge bg-success text-white rounded-pill px-2">+</span>
                    </Link>
                  ) : (
                    <Link to="/login" className="btn-arcade-wallet">
                      <i className="fa-solid fa-right-to-bracket"></i>
                      <span>PLAYER LOGIN</span>
                    </Link>
                  )}

                  {slideActive ? (
                    <Link to={activeSlide.route} className="btn-arcade-play">
                      <i className="fa-solid fa-play"></i>
                      <span>PLAY NOW</span>
                    </Link>
                  ) : (
                    <span className="btn-arcade-play opacity-50" style={{ cursor: 'not-allowed', pointerEvents: 'none' }}>
                      <i className="fa-solid fa-ban"></i>
                      <span>PAUSED</span>
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Live Big Winners Ticker Bar */}
      <div className="winners-ticker-bar mb-4" ref={tickerBarRef}>
        <div className="ticker-badge">
          <i className="fa-solid fa-trophy text-warning"></i>
          <span>LIVE DROPS</span>
        </div>
        <div className="ticker-marquee-wrapper">
          <div className="ticker-scroll-content" ref={tickerScrollRef}>
            {fallbackWinners.map((w, idx) => (
              <div key={idx} className="ticker-item">
                <span className="badge bg-dark border border-secondary text-light rounded-pill px-2 py-0 font-monospace" style={{ fontSize: '0.72rem' }}>
                  {w.user || w.player}
                </span>
                <span className="text-white-50">won</span>
                <span className="ticker-win-amt">
                  +₹{Number(w.amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                <span className="text-white-50">on</span>
                <span className="badge rounded-pill px-2 py-0 text-white" style={{ fontSize: '0.72rem', background: 'rgba(255, 255, 255, 0.15)' }}>
                  {w.game}
                </span>
                <span className="text-white-50 ms-2">&bull;</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. All Game Arenas Filter & Search Header */}
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-3" id="gamesSection">
        <div className="d-flex align-items-center gap-3">
          <span
            className="rounded-3 d-inline-flex align-items-center justify-content-center text-info"
            style={{ width: '42px', height: '42px', fontSize: '1.2rem', background: 'rgba(56, 189, 248, 0.14)', border: '1px solid rgba(56, 189, 248, 0.3)' }}
          >
            <i className="fa-solid fa-gamepad"></i>
          </span>
          <div>
            <h4 className="fw-bold mb-0 text-white" style={{ fontFamily: "'Outfit', sans-serif", letterSpacing: '0.4px' }}>
              ALL GAME ARENAS
            </h4>
            <span className="text-white-50 small">Pick a table and jump straight into live action</span>
          </div>
        </div>

        <div className="search-game-box">
          <i className="fa-solid fa-magnifying-glass"></i>
          <input
            type="text"
            className="form-control"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search game arena..."
          />
        </div>
      </div>

      {/* Category Pills Tabs */}
      <div className="category-scroll-wrap mb-4">
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className={`category-btn ${activeCategory === cat.id ? 'active' : ''}`}
            onClick={() => setActiveCategory(cat.id)}
          >
            <i className={`fa-solid ${cat.icon}`}></i>
            <span>{cat.name}</span>
            <span className="category-count">{cat.count}</span>
          </button>
        ))}
      </div>

      {/* 4. Game Cards Grid */}
      <div className="row g-2 g-sm-3 g-lg-4 mb-4" id="gamesCatalogGrid">
        {visibleGames.map((game) => (
          <div key={game.id} className="col-6 col-md-4 col-xl-3 game-card-wrapper">
            <div className="luxury-game-card" style={{ '--card-accent': game.accent_color }}>
              <div className="card-shimmer-sweep"></div>

              <div className="card-art-banner" style={{ background: game.bg_gradient }}>
                <div className="d-flex align-items-center justify-content-between mb-2 position-relative" style={{ zIndex: 2 }}>
                  <div
                    className={`game-status-chip ${
                      game.status === 'active' ? (game.badge_class === 'bg-success' ? 'is-live-success' : 'is-live') : 'is-upcoming'
                    }`}
                  >
                    {game.status === 'active' ? (
                      <>
                        <span className="live-radar-dot" style={{ width: '6px', height: '6px' }}></span>
                        <span>{game.badge}</span>
                      </>
                    ) : (
                      <>
                        <i className="fa-regular fa-clock me-1"></i>
                        <span>{game.badge}</span>
                      </>
                    )}
                  </div>
                  <div className="game-cat-chip">
                    <span>{game.category_name}</span>
                  </div>
                </div>

                <div className="position-relative" style={{ zIndex: 2 }}>
                  <div className="game-3d-icon-box">
                    <i className={`fa-solid ${game.icon}`}></i>
                  </div>
                  <h4 className="game-card-title">{game.title}</h4>
                </div>
              </div>

              <div className="card-content-area">
                <div>
                  <p className="game-card-desc">{game.subtitle}</p>
                  {game.tags?.length > 0 ? (
                    <div className="game-tags-list">
                      {game.tags.map((tag) => (
                        <span key={tag} className="game-tag-pill">
                          <i className="fa-solid fa-sparkles text-warning me-1" style={{ fontSize: '0.65rem' }}></i>
                          {tag}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>

                <div>
                  <div className="game-metrics-bar">
                    <div>
                      <span className="metric-label">Max Multiplier</span>
                      <span className="payout-badge">{game.payout}</span>
                    </div>
                    <div className="text-end">
                      <span className="metric-label">Live Action</span>
                      <div className="players-online-count">
                        {game.active_players > 0 ? (
                          <>
                            <span className="live-radar-dot"></span>
                            <span className="font-monospace fw-bold text-light">{game.active_players.toLocaleString('en-IN')}</span>
                            <span className="text-white-50" style={{ fontSize: '0.72rem' }}>
                              Online
                            </span>
                          </>
                        ) : (
                          <span className="text-white-50 small">
                            <i className="fa-regular fa-hourglass-half me-1"></i> Preview
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {game.status === 'active' ? (
                    <Link to={game.route} className="btn-luxury-play" style={{ background: game.bg_gradient }}>
                      <span>PLAY NOW</span>
                      <span className="btn-icon-arrow">
                        <i className="fa-solid fa-chevron-right"></i>
                      </span>
                    </Link>
                  ) : game.status === 'next' ? (
                    <button type="button" className="btn-luxury-next" onClick={() => openNextModal(game.title)}>
                      <i className="fa-solid fa-star text-warning me-2"></i>
                      <span>STARTING NEXT</span>
                    </button>
                  ) : game.status === 'inactive' ? (
                    <button type="button" className="btn-luxury-disabled" disabled>
                      <i className="fa-solid fa-ban me-2"></i>
                      <span>INACTIVE</span>
                    </button>
                  ) : (
                    <button type="button" className="btn-luxury-disabled" disabled>
                      <i className="fa-solid fa-code me-2"></i>
                      <span>{game.badge || 'COMING SOON'}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 5. Player Quick Command Terminal */}
      <div className="player-command-dock mb-3">
        <div className="row g-3">
          <div className="col-6 col-lg-3">
            <Link to={user ? '/wallet/deposit' : '/login'} className="dock-action-tile">
              <div className="dock-tile-icon text-success" style={{ background: 'rgba(16, 185, 129, 0.16)' }}>
                <i className="fa-solid fa-qrcode"></i>
              </div>
              <div>
                <div className="fw-bold small text-white">Deposit Coins</div>
                <div className="text-white-50" style={{ fontSize: '0.72rem' }}>
                  Instant UPI / QR
                </div>
              </div>
            </Link>
          </div>
          <div className="col-6 col-lg-3">
            <Link to={user ? '/wallet/withdraw' : '/login'} className="dock-action-tile">
              <div className="dock-tile-icon text-warning" style={{ background: 'rgba(245, 158, 11, 0.16)' }}>
                <i className="fa-solid fa-arrow-up-from-bracket"></i>
              </div>
              <div>
                <div className="fw-bold small text-white">Cashout Winnings</div>
                <div className="text-white-50" style={{ fontSize: '0.72rem' }}>
                  Direct Bank / UPI
                </div>
              </div>
            </Link>
          </div>
          <div className="col-6 col-lg-3">
            <Link to={user ? '/referral' : '/login'} className="dock-action-tile">
              <div className="dock-tile-icon text-info" style={{ background: 'rgba(56, 189, 248, 0.16)' }}>
                <i className="fa-solid fa-gift"></i>
              </div>
              <div>
                <div className="fw-bold small text-white">Refer &amp; Earn</div>
                <div className="text-white-50" style={{ fontSize: '0.72rem' }}>
                  Invite &amp; Get Bonus
                </div>
              </div>
            </Link>
          </div>
          <div className="col-6 col-lg-3">
            <a href={`mailto:${supportEmail}`} className="dock-action-tile">
              <div className="dock-tile-icon text-info" style={{ background: 'rgba(14, 165, 233, 0.16)' }}>
                <i className="fa-solid fa-envelope"></i>
              </div>
              <div>
                <div className="fw-bold small text-white">24x7 Support Desk</div>
                <div className="text-white-50" style={{ fontSize: '0.72rem' }}>
                  Email Support
                </div>
              </div>
            </a>
          </div>
        </div>

        <div
          className="mt-3 p-2 p-sm-3 rounded-4 d-flex flex-wrap align-items-center justify-content-between gap-2"
          style={{
            background: 'linear-gradient(135deg, rgba(0, 136, 204, 0.2), rgba(14, 165, 233, 0.08))',
            border: '1px solid rgba(56, 189, 248, 0.35)',
          }}
        >
          <div className="d-flex align-items-center gap-2 gap-sm-3 min-w-0">
            <div
              className="dock-tile-icon text-white"
              style={{ background: 'linear-gradient(135deg, #0088cc, #0ea5e9)', boxShadow: '0 4px 14px rgba(14, 165, 233, 0.4)' }}
            >
              <i className="fa-brands fa-telegram fs-4"></i>
            </div>
            <div className="min-w-0">
              <div className="fw-bold small text-white text-truncate">
                Join Official Telegram <span className="text-info">@S16BGamingOfficial</span>
              </div>
              <div className="text-white-50 text-truncate" style={{ fontSize: '0.72rem' }}>
                Live game updates, announcements &amp; instant community support
              </div>
            </div>
          </div>
          <a
            href="https://t.me/S16BGamingOfficial"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-sm fw-bold text-white rounded-pill px-3 py-2 flex-shrink-0 ms-auto"
            style={{ background: 'linear-gradient(135deg, #0088cc, #0ea5e9)', boxShadow: '0 4px 14px rgba(0, 136, 204, 0.4)' }}
          >
            <i className="fa-brands fa-telegram me-1"></i> Join Channel
          </a>
        </div>
      </div>

      {/* 6. SEO Overview & FAQ Section */}
      <section
        aria-label="About S16B and Frequently Asked Questions"
        className="rounded-4 p-3 p-md-4 mb-3"
        style={{ background: '#0b1528', border: '1px solid rgba(56, 189, 248, 0.14)' }}
      >
        <div className="row g-3 align-items-start">
          <div className="col-lg-5">
            <h2 className="h6 fw-bold text-white mb-2">
              <i className="fa-solid fa-shield-halved text-info me-2"></i>About S16B Live Gaming Arena
            </h2>
            <p className="text-white-50 small mb-0" style={{ lineHeight: 1.55 }}>
              S16B brings Aviator Crash, WinGo Color Prediction, 2-Digit Hourly Lottery (90X), Mines 5x5, Vortex Wheel,
              Dragon Tiger, 20-20 Teen Patti, Andar Bahar, European Roulette, and Horse Racing Derby into one unified,
              mobile-friendly platform with real-time IST settlements and instant wallet tracking.
            </p>
          </div>
          <div className="col-lg-7">
            <h3 className="h6 fw-bold text-white mb-2">Frequently Asked Questions</h3>
            <div className="d-flex flex-column gap-2">
              <details className="rounded-3 px-3 py-2" style={{ background: 'rgba(15, 23, 42, 0.7)', border: '1px solid rgba(148, 163, 184, 0.15)' }}>
                <summary className="small fw-semibold text-white" style={{ cursor: 'pointer' }}>What games can I play on S16B?</summary>
                <p className="text-white-50 small mb-0 mt-1">
                  S16B offers Aviator Live Crash, WinGo Color Prediction (30s, 1m, 3m, 5m), 2-Digit Hourly Lottery (90X), Mines 5x5, Vortex Wheel, Dragon Tiger, 20-20 Teen Patti, Andar Bahar, European Roulette 36x, and Horse Racing Derby.
                </p>
              </details>
              <details className="rounded-3 px-3 py-2" style={{ background: 'rgba(15, 23, 42, 0.7)', border: '1px solid rgba(148, 163, 184, 0.15)' }}>
                <summary className="small fw-semibold text-white" style={{ cursor: 'pointer' }}>How fast are deposits and payouts on S16B?</summary>
                <p className="text-white-50 small mb-0 mt-1">
                  Game rounds settle automatically in real time in your unified S16B wallet, with UPI/QR deposits and bank/UPI withdrawal tracking directly in your passbook.
                </p>
              </details>
              <details className="rounded-3 px-3 py-2" style={{ background: 'rgba(15, 23, 42, 0.7)', border: '1px solid rgba(148, 163, 184, 0.15)' }}>
                <summary className="small fw-semibold text-white" style={{ cursor: 'pointer' }}>Does S16B use IST timings for Lottery and WinGo rounds?</summary>
                <p className="text-white-50 small mb-0 mt-1">
                  Yes, all hourly 2-Digit Lottery slots (XA to XJ) and WinGo prediction rounds follow Indian Standard Time (IST).
                </p>
              </details>
              <details className="rounded-3 px-3 py-2" style={{ background: 'rgba(15, 23, 42, 0.7)', border: '1px solid rgba(148, 163, 184, 0.15)' }}>
                <summary className="small fw-semibold text-white" style={{ cursor: 'pointer' }}>How do I start playing on S16B?</summary>
                <p className="text-white-50 small mb-0 mt-1">
                  Register or log in on S16B, add funds via UPI/QR from the Deposit section, and choose any live arena game to play immediately.
                </p>
              </details>
            </div>
          </div>
        </div>
      </section>

      {/* Modal for Next Game Announcement */}
      <div className="modal fade" id="nextGameModal" tabIndex="-1" aria-hidden="true">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content border-0 rounded-4 shadow-lg overflow-hidden bg-dark text-white">
            <div className="p-4 text-white text-center" style={{ background: 'linear-gradient(135deg, #d97706 0%, #b45309 100%)' }}>
              <div
                className="rounded-circle d-inline-flex align-items-center justify-content-center bg-white text-warning mb-2"
                style={{ width: '64px', height: '64px', fontSize: '2rem' }}
              >
                <i className="fa-solid fa-diamond"></i>
              </div>
              <h4 className="fw-bold mb-1">{nextGameTitle}</h4>
              <div className="badge bg-black bg-opacity-30 rounded-pill px-3 py-1">Next Game in Development</div>
            </div>
            <div className="modal-body p-4 text-center">
              <p className="text-white-50 mb-3">
                We are currently building this live arena with automated fair rounds and instant payouts!
              </p>
              <button type="button" className="btn btn-warning rounded-pill px-4 fw-bold text-dark" data-bs-dismiss="modal">
                Got It!
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
