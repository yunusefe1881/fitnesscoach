import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as authService from '../services/authService.js';
import { subscribeToChanges } from '../data/db.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setUser(await authService.getSessionUser());
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
    // Keep name/avatar in sync after profile edits; log out after a data reset.
    return subscribeToChanges((table) => {
      if (table === 'users' || table === '*') refresh();
    });
  }, [refresh]);

  const value = useMemo(
    () => ({
      user,
      loading,
      isTrainer: user?.role === 'trainer',
      isStudent: user?.role === 'student',
      login: async (credentials) => {
        const u = await authService.login(credentials);
        setUser(u);
        return u;
      },
      register: async (data) => {
        const u = await authService.registerTrainer(data);
        setUser(u);
        return u;
      },
      logout: () => {
        authService.logout();
        setUser(null);
      },
      refresh,
    }),
    [user, loading, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
