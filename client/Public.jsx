import React, { useEffect, useState } from "react";
import { api } from "./api.js";
import Story from "./story/Story.jsx";
export default function Public({
  slug
}) {
  const key = "ks.view." + slug,
    path = "/public/pages/" + encodeURIComponent(slug);
  const [page, setPage] = useState(null),
    [err, setErr] = useState(""),
    [tick, setTick] = useState(Date.now()),
    [password, setPassword] = useState("");
  const headers = () => ({
    "x-view-token": sessionStorage.getItem(key) || ""
  });
  async function load() {
    const p = await api(path, "GET", undefined, headers());
    setPage(p);
    setErr("");
    if (!p.locked) api(path + "/view", "POST", {}, headers()).catch(() => {});
  }
  useEffect(() => {
    load().catch(e => setErr(e.message));
  }, [slug]);
  useEffect(() => {
    if (!page?.revealAt) return;
    const clock = setInterval(() => {
      const now = Date.now();
      setTick(now);
      if (now >= Date.parse(page.revealAt)) {
        clearInterval(clock);
        load().catch(e => setErr(e.message));
      }
    }, 500);
    return () => clearInterval(clock);
  }, [page?.revealAt]);
  async function unlock(e) {
    e.preventDefault();
    try {
      const r = await api(path + "/unlock", "POST", {
        password
      });
      sessionStorage.setItem(key, r.viewToken);
      await load();
    } catch (e) {
      setErr(e.message);
    }
  }
  if (page && !page.locked) return <Story p={page} slug={slug} headers={headers()} />;
  const seconds = Math.max(0, Math.ceil((Date.parse(page?.revealAt) - tick) / 1000));
  return <main className="gate">
      <div className="panel">
        <div className="eyebrow">Keepsake · Private letter</div>
        <h1>
          {page ? "A surprise for " + page.name : err ? "This keepsake is unavailable." : "Opening your keepsake…"}
        </h1>
        {page?.revealAt && <div className="countdown">
          {[[Math.floor(seconds / 86400), "days"], [Math.floor(seconds / 3600) % 24, "hours"], [Math.floor(seconds / 60) % 60, "minutes"], [seconds % 60, "seconds"]].map(([n, k]) => <div key={k}>
            <b key={n}>
              {String(n).padStart(2, "0")}
            </b>
            <small>
              {k}
            </small>
          </div>)}
        </div>}
        {page?.passwordRequired && <form onSubmit={unlock}>
          <label>Page password<input autoFocus required type="password" value={password} onChange={e => setPassword(e.target.value)} /></label>
          <button>Unlock letter</button>
        </form>}
        <output>
          {err}
        </output>
        <a href="/">Create your own surprise ↗</a>
      </div>
    </main>;
}
