// REAL LOGIN (Member 1). Stub er jaygay eta boshe. useAuth() => { user, loading, login, logout }
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

function isExpired(token) {
  try {
    return JSON.parse(atob(token.split('.')[1])).exp * 1000 < Date.now();
  } catch {
    return true;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('stubUserId');
    setUser(null);
  }, []);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token || isExpired(token)) {
      logout();
    } else {
      try {
        setUser((await api('/me')).user);
      } catch {
        logout();
      }
    }
    setLoading(false);
  }, [logout]);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  // Backend 401 dile ba 10 min shesh hole auto logout
  useEffect(() => {
    window.addEventListener('auth-expired', logout);
    const timer = setInterval(() => {
      const token = localStorage.getItem('token');
      if (token && isExpired(token)) logout();
    }, 5000);
    return () => {
      window.removeEventListener('auth-expired', logout);
      clearInterval(timer);
    };
  }, [logout]);

  async function login(token) {
    localStorage.removeItem('stubUserId');
    localStorage.setItem('token', token);
    setLoading(true);
    await loadUser();
  }

  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>;
}
