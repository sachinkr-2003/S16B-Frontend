export function S16BMark({ size = 38, admin = false, className = '' }) {
  const uid = admin ? 's16bCrestAdmin' : 's16bCrestUser';
  const strokeMid = admin ? '#6366f1' : '#10b981';
  const strokeEnd = admin ? '#818cf8' : '#f59e0b';
  const pillStart = admin ? '#38bdf8' : '#10b981';
  const pillEnd = admin ? '#818cf8' : '#06b6d4';

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      fill="none"
      className={className}
      aria-hidden="true"
      style={{ flexShrink: 0, display: 'inline-block', filter: 'drop-shadow(0 3px 8px rgba(14, 165, 233, 0.28))' }}
    >
      <defs>
        <linearGradient id={`${uid}Bg`} x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#050c1a" />
          <stop offset="55%" stopColor={admin ? '#1e1b4b' : '#0d2142'} />
          <stop offset="100%" stopColor="#071529" />
        </linearGradient>
        <linearGradient id={`${uid}Gold`} x1="20" y1="10" x2="44" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="50%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
        <linearGradient id={`${uid}Edge`} x1="5" y1="5" x2="59" y2="59" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="50%" stopColor={strokeMid} />
          <stop offset="100%" stopColor={strokeEnd} />
        </linearGradient>
        <linearGradient id={`${uid}Pill`} x1="40" y1="24" x2="54" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={pillStart} />
          <stop offset="100%" stopColor={pillEnd} />
        </linearGradient>
      </defs>
      <path
        d="M12 4.5 H52 C56.2 4.5 59.5 7.8 59.5 12 V36 C59.5 47 46.8 55.6 32 60 C17.2 55.6 4.5 47 4.5 36 V12 C4.5 7.8 7.8 4.5 12 4.5 Z"
        fill={`url(#${uid}Bg)`}
        stroke={`url(#${uid}Edge)`}
        strokeWidth="2.6"
      />
      <path
        d="M13 7.8 H51 C54 7.8 56.2 10 56.2 13 V35.3 C56.2 44.5 45 52 32 56 C19 52 7.8 44.5 7.8 35.3 V13 C7.8 10 10 7.8 13 7.8 Z"
        stroke="#ffffff"
        strokeOpacity="0.15"
        strokeWidth="1"
      />
      <path d="M22.5 19 L20.5 12.2 L27 15.2 L32 9.8 L37 15.2 L43.5 12.2 L41.5 19 Z" fill={`url(#${uid}Gold)`} />
      <rect x="22.5" y="20.2" width="19" height="1.8" rx="0.9" fill={`url(#${uid}Gold)`} />
      <path
        d="M18.8 27.6 C18 25.8 11.8 25.8 11.4 28.6 C11 31.6 19.2 31.6 18.8 35.6 C18.4 39 11.8 39.2 11 37.2"
        stroke="#FFFFFF"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path d="M22.4 28.5 L25.2 26.2 V38.5" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M36.6 27.2 C34.4 25.5 29.8 26.8 29.6 32.5 C29.4 36.8 31.4 38.6 34 38.6 C36.4 38.6 37.6 36.8 37.4 34.5 C37.2 32.3 35.1 31.5 30.6 32.4"
        stroke="#FFFFFF"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="40.4" y="24.5" width="13.2" height="15.8" rx="4.2" fill={`url(#${uid}Pill)`} />
      <path
        d="M44.1 27.2 V37.6 M44.1 27.2 H48.2 C49.9 27.2 50.7 28.1 50.7 29.5 C50.7 30.8 49.8 31.8 48.2 32 H44.1 M44.1 32 H48.6 C50.4 32 51.2 33.1 51.2 34.8 C51.2 36.5 50.1 37.6 48.3 37.6 H44.1"
        stroke="#04121f"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M18 44.8 L32 49.8 L46 44.8" stroke={`url(#${uid}Edge)`} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function S16BLogo({ variant = 'header', siteName = 'S16B' }) {
  const isFooter = variant === 'footer';
  const markSize = isFooter ? 36 : 40;
  const brandPrefix = siteName && siteName !== 'S16B' ? siteName : 'S16';
  const hasSplitB = !siteName || siteName === 'S16B';

  return (
    <span className="d-inline-flex align-items-center gap-2" style={{ flexShrink: 0 }}>
      <S16BMark size={markSize} />
      <span className={isFooter ? 'd-flex flex-column' : 'brand-text'} style={{ whiteSpace: 'nowrap' }}>
        <span
          className={isFooter ? 'footer-brand-title' : 'brand-title'}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', lineHeight: 1.05 }}
        >
          {hasSplitB ? (
            <>
              <span
                className={isFooter ? '' : 'brand-vijay'}
                style={{
                  color: isFooter ? '#ffffff' : '#07142b',
                  letterSpacing: '-0.6px',
                  fontWeight: 900,
                }}
              >
                S16
              </span>
              <span
                className={isFooter ? '' : 'brand-bhagya'}
                style={
                  isFooter
                    ? {
                        background: 'linear-gradient(135deg, #10b981, #06b6d4)',
                        color: '#04121f',
                        padding: '1px 7px',
                        borderRadius: '6px',
                        fontSize: '0.9em',
                        fontWeight: 900,
                      }
                    : {
                        background: 'linear-gradient(135deg, #07142b 0%, #0f284a 100%)',
                        border: '1.5px solid #0ea5e9',
                        color: '#34d399',
                        padding: '0px 7px',
                        borderRadius: '7px',
                        fontSize: '0.86em',
                        fontWeight: 900,
                        boxShadow: '0 2px 8px rgba(14, 165, 233, 0.22)',
                      }
                }
              >
                B
              </span>
            </>
          ) : (
            <span className={isFooter ? '' : 'brand-vijay'} style={{ color: isFooter ? '#ffffff' : '#07142b' }}>
              {brandPrefix}
            </span>
          )}
        </span>
        <span
          className={isFooter ? 'footer-tagline' : 'brand-tagline'}
          style={{
            whiteSpace: 'nowrap',
            color: isFooter ? '#38bdf8' : '#0284c7',
            fontWeight: 800,
          }}
        >
          CLEAR • FAST • RELIABLE
        </span>
      </span>
    </span>
  );
}
