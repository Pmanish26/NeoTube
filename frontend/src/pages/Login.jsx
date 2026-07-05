import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

export const Login = () => {
  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto mt-16 max-w-sm rounded-xl2 border border-line bg-surface p-8">
      <h1 className="mb-6 text-center font-display text-2xl font-semibold">Sign in to NeoTube</h1>

      <div className="mb-4 flex justify-center">
        <GoogleLogin
          onSuccess={async (cred) => {
            if (!cred.credential) return;
            try {
              await loginWithGoogle(cred.credential);
              navigate("/");
            } catch {
              toast.error("Google sign-in failed");
            }
          }}
          onError={() => toast.error("Google sign-in failed")}
          theme="filled_black"
        />
      </div>

      <div className="my-4 flex items-center gap-3 text-xs text-mist">
        <div className="h-px flex-1 bg-line" /> or <div className="h-px flex-1 bg-line" />
      </div>

      <form onSubmit={submit} className="space-y-4">
        <input
          type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-lg border border-line bg-ink px-4 py-2.5 text-sm outline-none focus:border-signal"
        />
        <input
          type="password" required placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-lg border border-line bg-ink px-4 py-2.5 text-sm outline-none focus:border-signal"
        />
        <button disabled={loading} className="w-full rounded-lg bg-signal py-2.5 text-sm font-medium disabled:opacity-60">
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-mist">
        No account? <Link to="/register" className="text-signal">Create one</Link>
      </p>
    </div>
  );
};
