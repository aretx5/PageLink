"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function Header() {
  const [user, setUser] = useState(undefined);
  const router = useRouter();
  useEffect(() => {
    fetch("/api/auth/me").then((r) => r.json()).then((d) => setUser(d.user || null)).catch(() => setUser(null));
  }, []);
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/");
    router.refresh();
  }
  return (
    <header className="topbar">
      <div className="wrap">
        <Link className="logo" href="/">Page<span>Link</span></Link>
        <nav className="nav">
          {user ? (
            <>
              <Link className="btn ghost-dark small" href="/dashboard">My sites</Link>
              <span style={{ fontSize: 14, color: "#c9d6e6" }}>{user.username}</span>
              <button className="btn ghost-dark small" onClick={logout}>Log out</button>
            </>
          ) : user === null ? (
            <>
              <Link className="btn ghost-dark small" href="/login">Log in</Link>
              <Link className="btn primary small" href="/signup">Create account</Link>
            </>
          ) : null}
        </nav>
      </div>
    </header>
  );
}
