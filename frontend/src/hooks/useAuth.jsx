import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, setExpiredHandler, token } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // checking: a stored session is being confirmed. error: it could not be confirmed.
  const [status, setStatus] = useState(token.get() ? 'checking' : 'ready');

  const signOut = useCallback(() => { token.clear(); setUser(null); setStatus('ready'); }, []);
  const accept = useCallback((session) => { token.set(session.token); setUser(session.user); setStatus('ready'); return session.user; }, []);
  const restore = useCallback(async () => {
    if (!token.get()) return;
    setStatus('checking');
    try {
      setUser((await api.me()).user);
      setStatus('ready');
    } catch (error) {
      // An expired session has already been cleared; anything else is worth retrying.
      setStatus(error.status === 401 ? 'ready' : 'error');
    }
  }, []);

  useEffect(() => { setExpiredHandler(signOut); restore(); }, [restore, signOut]);
  useEffect(() => {
    // Keep other tabs in step when the session changes here.
    const sync = (event) => { if (event.key === 'gridflow.token') { if (event.newValue) restore(); else signOut(); } };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [restore, signOut]);

  const value = useMemo(() => ({ user, status, accept, signOut, restore, setUser }), [user, status, accept, signOut, restore]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
