import { createContext, useContext, useEffect, useState } from 'react';
import { getToken, saveToken, clearToken, loginUser, registerUser, getMe, updateMe } from './api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(getToken()));

  // When the app starts: if a token is saved, ask the server who it belongs to
  useEffect(() => {
    if (!getToken()) return;
    let active = true;
    getMe()
      .then((me) => {
        if (active) setUser(me);
      })
      .catch(() => clearToken())
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function login(email, password) {
    const data = await loginUser({ email, password });
    saveToken(data.token);
    setUser(data.user);
  }

  async function register(name, email, password) {
    const data = await registerUser({ name, email, password });
    saveToken(data.token);
    setUser(data.user);
  }

  async function updateName(name) {
    const updated = await updateMe(name);
    setUser(updated);
    return updated;
  }

  function logout() {
    clearToken();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, updateName, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}
