import React, { lazy, Suspense, useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/noto-sans-devanagari";
import "./studio.css";
import { api, session } from "./api.js";
const Public = lazy(() => import("./Public.jsx")),
  Wizard = lazy(() => import("./wizard/Wizard.jsx")),
  Landing = lazy(() => import("./Landing.jsx"));
const named = (load, key) => lazy(() => load().then(m => ({
  default: m[key]
})));
const Templates = named(() => import("./Landing.jsx"), "Templates"),
  dashboard = () => import("./Dashboard.jsx"),
  Dashboard = named(dashboard, "Dashboard"),
  Admin = named(dashboard, "Admin"),
  Insights = named(dashboard, "Insights");
function Auth({
  signup
}) {
  const [note, setNote] = useState(""),
    [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const data = await api("/auth/" + (signup ? "register" : "login"), "POST", Object.fromEntries(new FormData(e.currentTarget)));
      sessionStorage.setItem("keepsake.access", data.token);
      location.assign(sessionStorage.getItem("ks.return") || "/dashboard");
      sessionStorage.removeItem("ks.return");
    } catch (e) {
      setNote(e.message);
    } finally {
      setBusy(false);
    }
  }
  return <main className="gate">
      <form className="panel" onSubmit={submit}>
        <p className="eyebrow">Creator studio</p>
        <h1>
          {signup ? "Start a keepsake." : "Welcome back."}
        </h1>
        {signup && <label>Your name<input name="name" required maxLength={40} /></label>}
        <label>Email<input name="email" type="email" autoComplete="email" required /></label>
        <label>Password<input type="password" name="password" minLength={8} maxLength={72} autoComplete={signup ? "new-password" : "current-password"} required /></label>
        <button disabled={busy}>
          {busy ? "Please wait…" : signup ? "Create account" : "Sign in"}
        </button>
        <output>
          {note}
        </output>
        <a href={signup ? "/login" : "/signup"}>
          {signup ? "Already registered? Sign in" : "New here? Create an account"}
        </a>
      </form>
    </main>;
}
function App() {
  const path = location.pathname,
    parts = path.split("/").filter(Boolean);
  const [user, setUser] = useState(null),
    [loading, setLoading] = useState(Boolean(session())),
    [error, setError] = useState("");
  useEffect(() => {
    if (!session()) return;
    api("/auth/me").then(setUser).catch(e => {
      if (e.status === 401) sessionStorage.removeItem("keepsake.access");else setError(e.message);
    }).finally(() => setLoading(false));
  }, []);
  const protectedPath = ["create", "dashboard", "pages", "admin"].includes(parts[0]);
  useEffect(() => {
    if (protectedPath && !loading && !user && !error) {
      sessionStorage.setItem("ks.return", path);
      location.replace("/login");
    }
  }, [loading, user, error]);
  async function logout() {
    try {
      await api("/auth/logout", "POST");
    } finally {
      sessionStorage.removeItem("keepsake.access");
      location.assign("/");
    }
  }
  if (parts[0] === "w" && parts.length === 2) return <Public slug={decodeURIComponent(parts[1])} />;
  let content;
  if (protectedPath && (loading || !user)) content = <main className="shell">
      {error || "Opening your studio…"}
    </main>;else if (!parts.length) content = <Landing />;else if (path === "/templates") content = <Templates />;else if (["/signup", "/login"].includes(path)) content = <Auth signup={path === "/signup"} />;else if (path === "/dashboard") content = <Dashboard />;else if (path === "/admin") content = user.role === "ADMIN" ? <Admin /> : <main className="shell">Admin access required.</main>;else if (path === "/create" || parts[0] === "create" && parts[2] === "review" || parts[0] === "pages" && parts[2] === "edit") content = <Wizard id={parts[1]} user={user} review={parts[2] === "review"} />;else if (parts[0] === "pages" && parts[2] === "insights") content = <Insights id={parts[1]} />;else content = <main className="shell">
      <h1>Page not found.</h1>
      <a href="/">Create your own surprise →</a>
    </main>;
  return <>
      <nav>
        <a className="brand" href="/"><span>✳</span> Keepsake</a>
        <div>
          <a href="/templates">Templates</a>
          {user ? <>
            <a href="/dashboard">My pages</a>
            {user.role === "ADMIN" && <a href="/admin">Admin</a>}
            <button className="link" onClick={logout}>Sign out</button>
          </> : <a className="btn sub" href="/login">Sign in</a>}
        </div>
      </nav>
      {content}
      <footer className="appfoot">Keepsake · Occasion studio</footer>
    </>;
}
createRoot(document.getElementById("root")).render(<Suspense fallback={<main className="shell">Opening Keepsake…</main>}>
      <App />
    </Suspense>);
