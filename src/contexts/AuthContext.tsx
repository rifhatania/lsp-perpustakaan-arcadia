"use client";

import { createContext, useContext, useState, ReactNode } from "react";
import supabase from "@/lib/db";
import { AuthUser } from "@/types/auth";

interface AuthContextType {
  user: AuthUser | null;
  loginAdmin: (id: string, password: string) => Promise<boolean>;
  loginPeminjam: (id: string, password: string) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(null);

  const loginAdmin = async (username: string, password: string) => {
  const { data, error } = await supabase
    .from("admin")
    .select("*")
    .eq("user_admin", username)
    .single();

  if (error || !data) return false;
  if (data.pass_admin !== password) return false;

  setUser({ type: "admin", data });
  return true;
};

  const loginPeminjam = async (username: string, password: string) => {
  const { data, error } = await supabase
    .from("peminjam")
    .select("*")
    .eq("user_peminjam", username)
    .single();

  if (error || !data) return false;
  if (data.pass_peminjam !== password) return false;

  setUser({ type: "peminjam", data });
  return true;
};

  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, loginAdmin, loginPeminjam, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
