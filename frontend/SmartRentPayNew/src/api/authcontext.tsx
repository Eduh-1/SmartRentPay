import React, { createContext, useContext, useEffect, useState } from "react";
import api, { loadTokens, saveTokens, clearTokens } from "@/src/api/axios";
import { storage } from "@/src/api/storage";
import { router } from "expo-router";
import { endpoints } from "@/src/api/endpoints";

export interface User {
  id: string;
  username: string;
  full_name?: string;
  email: string;
  role: "tenant" | "landlord";
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Restore session on app start
  useEffect(() => {
    const init = async () => {
      await loadTokens(); // this should restore access/refresh tokens into axios defaults

      const storedUser = await storage.get("user");
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
      setLoading(false);
    };

    init();
  }, []);

  const login = async (username: string, password: string) => {
    try {
      const res = await api.post(endpoints.auth.login, {
        username,
        password,
      });

      const { access, refresh } = res.data;
      await saveTokens(access, refresh);

      // Fetch current user using the endpoint (now with fresh tokens)
      const userRes = await api.get(endpoints.auth.me);
      const userData: User = userRes.data;

      await storage.set("user", JSON.stringify(userData));
      setUser(userData);

      // Role-based routing
      if (userData.role === "tenant") {
        router.replace("/(tenant)/dashboard");
      } else {
        router.replace("/(landlord)/dashboard");
      }
    } catch (error: any) {
      console.error("LOGIN ERROR:", error?.response?.data || error.message);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await clearTokens();
      await storage.remove("user");
      setUser(null);
      router.replace("/login");
    } catch (error) {
      console.warn("Logout failed", error);
    }
  };

  if (loading) return null;

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);