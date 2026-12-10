// ============================================================
// STUB LOGIN (skeleton). Member 1 ei file replace korbe real login diye.
// Shobai useAuth() theke { user, loading, logout } pabe. Ei 3 ta thakbe.
// user = { _id, name, email, role }
// ============================================================
import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api('/me')
      .then((d) => setUser(d.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  // Stub: user switch korle id save kore page reload
  function switchUser(id) {
    localStorage.setItem('stubUserId', id);
    window.location.reload();
  }
  function logout() {
    localStorage.removeItem('stubUserId');
    window.location.reload();
  }

  return <AuthContext.Provider value={{ user, loading, logout, switchUser }}>{children}</AuthContext.Provider>;
}
