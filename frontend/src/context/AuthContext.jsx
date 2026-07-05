import React, { createContext, useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { getMeApi, loginApi, logoutApi, registerApi, googleAuthApi } from "../api/auth.api";

const AuthContext = createContext(undefined);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMeApi()
      .then((u) => setUser(u))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const data = await loginApi({ email, password });
    setUser(data.user);
    toast.success("Welcome back!");
  };

  const register = async (data) => {
    const res = await registerApi(data);
    setUser(res.user);
    toast.success("Account created — welcome to NeoTube!");
  };

  const loginWithGoogle = async (credential) => {
    const data = await googleAuthApi(credential);
    setUser(data.user);
    toast.success("Signed in with Google");
  };

  const logout = async () => {
    await logoutApi();
    setUser(null);
    toast.success("Logged out");
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, loginWithGoogle, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
