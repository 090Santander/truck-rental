import { createContext, useContext, useEffect, useState } from "react";
import { api, basic, session } from "../api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => session.get());

  useEffect(() => {
    const expirar = () => { session.clear(); setUser(null); };
    window.addEventListener("auth:expired", expirar);
    return () => window.removeEventListener("auth:expired", expirar);
  }, []);

  /** Valida las credenciales contra /api/auth/me y guarda usuario, roles y token en la sesión. */
  const login = async (username, password) => {
    const token = basic(username, password);
    const me = await api.me(token);
    const s = { username: me.username, roles: me.roles, token };
    session.set(s);
    setUser(s);
    return s;
  };

  const logout = () => { session.clear(); setUser(null); };

  const hasRole = (...roles) => !!user && user.roles.some((r) => roles.includes(r));
  const rol = user?.roles?.[0];

  return (
    <AuthContext.Provider value={{ user, rol, login, logout, hasRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
