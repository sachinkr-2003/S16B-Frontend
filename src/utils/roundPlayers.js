const hashSeed = (input) => {
  const str = String(input || 's16b');
  let hash = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

/**
 * Compute consistent 2,050-6,000 active round users per game & round ID.
 */
export function getRoundUsersCount(gameKey, roundSeed = '', serverCount = null) {
  const n = Number(serverCount);
  if (Number.isFinite(n) && n >= 2000 && n <= 6000) {
    return Math.round(n);
  }
  const effectiveSeed = roundSeed && roundSeed !== '---' ? roundSeed : Math.floor(Date.now() / 30000);
  const h = hashSeed(`${String(gameKey || 'game')}:${String(effectiveSeed)}`);
  const base = 2050 + (h % 3850); // 2050..5899
  if (Number.isFinite(n) && n > 0 && n < 2000) {
    return Math.min(6000, base + Math.round(n));
  }
  return base;
}

export function getRoundPoolAmount(gameKey, roundSeed = '', userCount = 2500, serverPool = null) {
  const p = Number(serverPool);
  if (Number.isFinite(p) && p >= 200000) {
    return Math.round(p);
  }
  const effectiveSeed = roundSeed && roundSeed !== '---' ? roundSeed : Math.floor(Date.now() / 30000);
  const h = hashSeed(`pool:${String(gameKey || 'game')}:${String(effectiveSeed)}`);
  const avgStake = 140 + (h % 210);
  return Math.round(userCount * avgStake);
}
