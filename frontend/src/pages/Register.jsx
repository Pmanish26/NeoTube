import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

export const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", email: "", fullName: "", password: "" });
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form);
      navigate("/");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto mt-16 max-w-sm rounded-xl2 border border-line bg-surface p-8">
      <h1 className="mb-6 text-center font-display text-2xl font-semibold">Create your account</h1>
      <form onSubmit={submit} className="space-y-4">
        {["fullName", "username", "email"].map((field) => (
          <input
            key={field}
            required
            placeholder={field === "fullName" ? "Full name" : field === "username" ? "Username" : "Email"}
            type={field === "email" ? "email" : "text"}
            value={form[field]}
            onChange={(e) => setForm({ ...form, [field]: e.target.value })}
            className="w-full rounded-lg border border-line bg-ink px-4 py-2.5 text-sm outline-none focus:border-signal"
          />
        ))}
        <input
          required type="password" placeholder="Password (min 8 characters)" minLength={8}
          value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="w-full rounded-lg border border-line bg-ink px-4 py-2.5 text-sm outline-none focus:border-signal"
        />
        <button disabled={loading} className="w-full rounded-lg bg-signal py-2.5 text-sm font-medium disabled:opacity-60">
          {loading ? "Creating account..." : "Sign up"}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-mist">
        Already have an account? <Link to="/login" className="text-signal">Sign in</Link>
      </p>
    </div>
  );
};
