"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Header from "./Header";

export default function AuthForm({ mode }) {
  const isSignup = mode === "signup";
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      const res = await fetch(`/api/auth/${isSignup ? "signup" : "login"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <>
      <Header />
      <main className="auth-wrap">
        <div className="card">
          <h1>{isSignup ? "Create your account" : "Welcome back"}</h1>
          <p className="sub">{isSignup ? "One account for all your hosted pages and links." : "Log in to manage your sites and links."}</p>
          <form onSubmit={submit}>
            <label htmlFor="username">Username</label>
            <input id="username" autoComplete="username" value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase())} required />
            <label htmlFor="password">Password</label>
            <input id="password" type="password"
              autoComplete={isSignup ? "new-password" : "current-password"}
              value={password} onChange={(e) => setPassword(e.target.value)} required />
            {isSignup && <div className="hint">At least 8 characters.</div>}
            {error && <div className="error">{error}</div>}
            <button className="btn primary full" disabled={busy}>
              {busy ? "Please wait…" : isSignup ? "Create account" : "Log in"}
            </button>
          </form>
          <div className="switch">
            {isSignup ? <>Already have an account? <Link href="/login">Log in</Link></>
                      : <>New to PageLink? <Link href="/signup">Create account</Link></>}
          </div>
        </div>
      </main>
    </>
  );
}
