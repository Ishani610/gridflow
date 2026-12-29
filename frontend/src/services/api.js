// The local address is only a fallback for `npm run dev`, so a production build never points at a visitor's own computer.
const BASE = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:4000/api' : '/api')).replace(/\/$/, '');
const TOKEN_KEY = 'gridflow.token';
// A sleeping free-tier server can take about a minute to answer its first request.
const TIMEOUT = 90_000;

let onExpired = () => {};
export const setExpiredHandler = (handler) => { onExpired = handler; };

export const token = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (value) => localStorage.setItem(TOKEN_KEY, value),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export class RequestError extends Error {
  constructor(message, status = 0, fields = {}) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

export async function request(path, { method = 'GET', body, query } = {}) {
  const search = new URLSearchParams(Object.entries(query ?? {}).filter(([, v]) => v !== '' && v != null)).toString();
  const sent = token.get();
  let response;
  try {
    response = await fetch(`${BASE}${path}${search ? `?${search}` : ''}`, {
      method,
      headers: { ...(body && { 'Content-Type': 'application/json' }), ...(sent && { Authorization: `Bearer ${sent}` }) },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT),
    });
  } catch {
    throw new RequestError('We could not reach GridFlow. Check your connection and try again.');
  }
  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    // A 401 on a signed-in request means the session ended; on a sign-in form it means a wrong password.
    if (response.status === 401 && sent && sent === token.get() && !path.endsWith('/login')) onExpired();
    throw new RequestError(data?.error?.message ?? 'Something went wrong. Please try again.', response.status, data?.error?.fields);
  }
  if (!data) throw new RequestError('GridFlow sent an unexpected reply. Please try again.', response.status);
  return data;
}

const tz = () => new Date().getTimezoneOffset();

export const api = {
  wake: () => fetch(`${BASE}/health`).catch(() => {}),
  register: (body) => request('/auth/register', { method: 'POST', body }),
  login: (body, admin) => request(admin ? '/auth/admin/login' : '/auth/login', { method: 'POST', body }),
  me: () => request('/auth/me'),
  updateProfile: (body) => request('/auth/me', { method: 'PUT', body }),
  changePassword: (body) => request('/auth/me/password', { method: 'PUT', body }),
  contact: (body) => request('/contact', { method: 'POST', body }),

  submitComplaint: (body) => request('/complaints', { method: 'POST', body }),
  myComplaints: (query) => request('/complaints', { query: { ...query, tz: tz() } }),
  myComplaint: (reference) => request(`/complaints/${encodeURIComponent(reference)}`),

  analytics: () => request('/admin/analytics', { query: { tz: tz() } }),
  complaints: (query) => request('/admin/complaints', { query: { ...query, tz: tz() } }),
  complaint: (id) => request(`/admin/complaints/${encodeURIComponent(id)}`),
  setStatus: (id, body) => request(`/admin/complaints/${id}/status`, { method: 'PATCH', body }),
  assign: (id, body) => request(`/admin/complaints/${id}/assignments`, { method: 'POST', body }),
  teams: () => request('/admin/teams'),
  saveTeam: ({ id, ...body }) => request(id ? `/admin/teams/${id}` : '/admin/teams', { method: id ? 'PUT' : 'POST', body }),
  deleteTeam: (id) => request(`/admin/teams/${id}`, { method: 'DELETE' }),
  messages: () => request('/admin/messages'),
  markMessage: (id, handled) => request(`/admin/messages/${id}`, { method: 'PATCH', body: { handled } }),
};
