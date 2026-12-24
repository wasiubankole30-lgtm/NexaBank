import { createContext, useCallback, useContext, useEffect, useState } from "react";
import api, { TOKEN_KEY } from "../api/axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
    setAccount(null);
  }, []);

  // Reloads the user and balance from the server
  const refresh = useCallback(async () => {
    if (!localStorage.getItem(TOKEN_KEY)) return;
    try {
      const { data } = await api.get("/auth/me");
      setUser(data.user);
      setAccount(data.account);
    } catch (error) {
      if ([401, 403].includes(error.response?.status)) logout();
    }
  }, [logout]);

  useEffect(() => {
    refresh().finally(() => setLoading(false));
  }, [refresh]);

  const startSession = (data) => {
    localStorage.setItem(TOKEN_KEY, data.token);
    setUser(data.user);
    setAccount(data.account);
    return data.user;
  };

  const googleLogin = async (credential) => startSession((await api.post("/auth/google", { credential })).data);
  const login = async (form) => startSession((await api.post("/auth/login", form)).data);
  const register = async (form) => startSession((await api.post("/auth/register", form)).data);

  return (
    <AuthContext.Provider value={{ user, account, loading, googleLogin, login, register, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
