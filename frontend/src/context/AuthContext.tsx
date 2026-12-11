import { createContext, useContext, useState, type ReactNode } from "react";
import type { AuthUser } from "../types";
import { api } from "../services/api";

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const stored = localStorage.getItem("event-ticket-auth");
  const initial = stored ? JSON.parse(stored) as { user: AuthUser; token: string } : null;
  const [user, setUser] = useState<AuthUser | null>(initial?.user || null);
  const [token, setToken] = useState<string | null>(initial?.token || null);

  const save = (nextUser: AuthUser, nextToken: string) => {
    setUser(nextUser);
    setToken(nextToken);
    localStorage.setItem(
      "event-ticket-auth",
      JSON.stringify({ user: nextUser, token: nextToken }),
    );
  };

  const login = async (email: string, password: string) => {
    const { data } = await api.post("/auth/login", { email, password });
    save(data.user, data.token);
  };

  const register = async (name: string, email: string, password: string) => {
    const { data } = await api.post("/auth/register", { name, email, password });
    save(data.user, data.token);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("event-ticket-auth");
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
