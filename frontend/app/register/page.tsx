"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useAuth } from "../../components/AuthContext";
import { useToast } from "../../components/ToastContext";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4000";

export default function RegisterPage() {
  const { login } = useAuth();
  const { showError, showSuccess } = useToast();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, name }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Registration failed");
        showError(data.message || "Registration failed");
        setLoading(false);
        return;
      }
      login({
        user: data.user,
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
      });
      showSuccess("Account created");
    } catch (err: any) {
      setError(err.message ?? "Registration failed");
      showError(err.message ?? "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <div className="card-title">Create your account</div>
          <div className="card-subtitle">Sign up to start tracking tasks</div>
        </div>
      </div>
      <form onSubmit={handleSubmit}>
        <div className="input-group">
          <label className="input-label" htmlFor="name">
            Name
          </label>
          <input
            id="name"
            type="text"
            className="input-field"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="input-group">
          <label className="input-label" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            type="email"
            className="input-field"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="input-group">
          <label className="input-label" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            type="password"
            className="input-field"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
          />
        </div>
        {error && <div className="error-text">{error}</div>}
        <button type="submit" className="primary-button" disabled={loading}>
          {loading ? "Creating account..." : "Create account"}
        </button>
      </form>
      <div style={{ marginTop: "0.75rem", fontSize: "0.85rem", textAlign: "center" }}>
        Already have an account?{" "}
        <Link href="/login" className="link">
          Sign in
        </Link>
      </div>
    </div>
  );
}

