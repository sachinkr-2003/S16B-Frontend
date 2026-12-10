const ENV_API_BASE = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const isLocalHost =
  typeof window !== 'undefined' &&
  /^(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)$/i.test(window.location.hostname);

export const API_BASE = ENV_API_BASE || (isLocalHost ? '' : 'https://s16b-backend.onrender.com');

export const getToken = () => localStorage.getItem('s16b_player_token') || '';
export const setToken = (token) => {
  if (token) localStorage.setItem('s16b_player_token', token);
  else localStorage.removeItem('s16b_player_token');
};

export const getCachedUser = () => {
  try {
    const raw = localStorage.getItem('s16b_player_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const setCachedUser = (user) => {
  try {
    if (user) localStorage.setItem('s16b_player_user', JSON.stringify(user));
    else localStorage.removeItem('s16b_player_user');
  } catch {
    // ignore storage errors
  }
};

export const uploadUrl = (p) => {
  if (!p) return '';
  const str = String(p);
  if (str.startsWith('http://') || str.startsWith('https://') || str.startsWith('data:') || str.startsWith('blob:')) {
    return str;
  }
  const normalized = str.startsWith('/uploads/') ? str : `/uploads/${str.replace(/^\/+/, '')}`;
  return `${API_BASE}${normalized}`;
};

export const apiFetch = async (path, options = {}) => {
  const token = getToken();
  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });

    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, data };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      data: {
        success: false,
        message: err?.message || 'Network error while connecting to server.',
      },
    };
  }
};
