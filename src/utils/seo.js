const SITE_ORIGIN = 'https://s16b.paynex.co.in';

export const ROUTE_SEO = [
  {
    path: '/',
    title: 'S16B - Live Casino, Aviator Crash, WinGo & 2D Lottery',
    description:
      'Play Aviator Crash, WinGo Color Prediction, 2-Digit Hourly Lottery, Mines 5x5, Vortex, Teen Patti, Dragon Tiger, Andar Bahar, Roulette & Horse Racing on S16B.',
    keywords: 'S16B, S16B Gaming, Aviator Crash, WinGo Color Prediction, 2-Digit Lottery, Mines, Dragon Tiger, Teen Patti, Roulette',
    robots: 'index, follow, max-snippet:-1, max-image-preview:large',
  },
  {
    path: '/login',
    title: 'Player Login - S16B',
    description: 'Sign in to your S16B player account for instant gameplay, wallet access, and live casino payouts.',
    robots: 'index, follow',
  },
  {
    path: '/register',
    title: 'Player Registration - S16B',
    description: 'Create your free S16B player account in seconds and start playing Aviator, WinGo, Lottery & Live Casino.',
    robots: 'index, follow',
  },
  {
    path: '/lottery',
    title: '2-Digit Hourly Lottery (90X) - S16B',
    description: 'Play hourly 2-digit lottery slots XA to XJ on S16B with up to 90X instant payout and live IST results.',
    robots: 'index, follow',
  },
  {
    path: '/wingo',
    title: 'WinGo Color Prediction (30s / 1m / 3m / 5m) - S16B',
    description: 'Play fast WinGo color and number prediction rounds on S16B with up to 9X multiplier and instant settlements.',
    robots: 'index, follow',
  },
  {
    path: '/andar-bahar',
    title: 'Andar Bahar Live Card Game - S16B',
    description: 'Play classic Indian Andar Bahar 50:50 live card battle with Joker card on S16B.',
    robots: 'index, follow',
  },
  {
    path: '/aviator',
    title: 'Aviator Live Crash Game - S16B',
    description: 'Play live Aviator crash multiplier game on S16B with dual bet controls, auto cashout & real-time flight curve.',
    robots: 'index, follow',
  },
  {
    path: '/mines',
    title: 'Mines 5x5 Arcade - S16B',
    description: 'Play Provably Fair Mines 5x5 gem hunt arcade game on S16B with custom bomb count and instant cashout.',
    robots: 'index, follow',
  },
  {
    path: '/vortex',
    title: 'Vortex Elemental Wheel - S16B',
    description: 'Spin the Vortex Elemental Wheel on S16B for live multipliers up to 200X.',
    robots: 'index, follow',
  },
  {
    path: '/teen-patti',
    title: '20-20 Teen Patti Live - S16B',
    description: 'Play 20-20 Teen Patti 3-card live casino battle Player A vs Player B on S16B.',
    robots: 'index, follow',
  },
  {
    path: '/dragon-tiger',
    title: 'Dragon Tiger Live - S16B',
    description: 'Play fast 25-second Dragon Tiger live card rounds with 50X Suited Tie payouts on S16B.',
    robots: 'index, follow',
  },
  {
    path: '/roulette',
    title: 'European Roulette 36x - S16B',
    description: 'Play authentic 37-pocket European Roulette live on S16B with 36X straight-up wins.',
    robots: 'index, follow',
  },
  {
    path: '/horse-racing',
    title: 'Horse Racing Derby Live - S16B',
    description: 'Bet on live virtual Horse Racing Derby heats on S16B with instant race settlements.',
    robots: 'index, follow',
  },
  {
    path: '/sports/cricket',
    title: 'Cricket Live Exchange - S16B',
    description: 'Live cricket exchange odds and match markets on S16B.',
    robots: 'index, follow',
  },
  {
    path: '/my-bets',
    title: 'My Bets History - S16B',
    description: 'View your S16B betting history across all live casino and arcade games.',
    robots: 'noindex, nofollow',
  },
  {
    path: '/wallet/deposit',
    title: 'Deposit Funds - S16B',
    description: 'Add funds securely to your S16B player wallet via UPI / QR.',
    robots: 'noindex, nofollow',
  },
  {
    path: '/wallet/withdraw',
    title: 'Withdraw Funds - S16B',
    description: 'Request fast wallet withdrawals from your S16B player account.',
    robots: 'noindex, nofollow',
  },
  {
    path: '/wallet/transactions',
    title: 'Passbook & Transactions - S16B',
    description: 'Track your deposits, withdrawals, bonuses, and game ledger on S16B.',
    robots: 'noindex, nofollow',
  },
  {
    path: '/referral',
    title: 'Refer & Earn - S16B',
    description: 'Invite friends to S16B and earn referral rewards.',
    robots: 'noindex, nofollow',
  },
  {
    path: '/security',
    title: 'Security & Passwords - S16B',
    description: 'Manage your S16B login password and transaction payment password.',
    robots: 'noindex, nofollow',
  },
];

function upsertMeta(attrName, attrValue, content) {
  if (typeof document === 'undefined' || !content) return;
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href) {
  if (typeof document === 'undefined' || !href) return;
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

/** Updates document title, meta description, robots, canonical, and social tags on route change. */
export function applyRouteSeo(pathname, siteName = 'S16B') {
  if (typeof document === 'undefined') return;
  const matched = ROUTE_SEO.find((r) => (r.path === '/' ? pathname === '/' : pathname.startsWith(r.path)));
  const title = matched ? matched.title.replace(/S16B/g, siteName || 'S16B') : `${siteName || 'S16B'} - Play Live Casino & Sports`;
  const description =
    matched?.description ||
    `Play Live Casino, Aviator Crash, WinGo Color Prediction, 2-Digit Lottery & Instant Games on ${siteName || 'S16B'}.`;
  const robots = matched?.robots || 'index, follow';
  const origin =
    typeof window !== 'undefined' && /^https?:/i.test(window.location.origin) && !/localhost|127\.0\.0\.1/i.test(window.location.origin)
      ? window.location.origin
      : SITE_ORIGIN;
  const canonicalUrl = `${origin}${pathname === '/' ? '/' : pathname}`;

  document.title = title;
  upsertMeta('name', 'description', description);
  if (matched?.keywords) upsertMeta('name', 'keywords', matched.keywords.replace(/S16B/g, siteName || 'S16B'));
  upsertMeta('name', 'robots', robots);
  upsertMeta('property', 'og:title', title);
  upsertMeta('property', 'og:description', description);
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('name', 'twitter:title', title);
  upsertMeta('name', 'twitter:description', description);
  upsertCanonical(canonicalUrl);
}
