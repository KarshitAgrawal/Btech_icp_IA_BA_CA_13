import React, { useEffect, useState } from "react";
import { api } from "../api.js";
export default function Wall({
  slug,
  t,
  headers
}) {
  const [items, setItems] = useState([]),
    [page, setPage] = useState(1),
    [total, setTotal] = useState(0),
    [status, setStatus] = useState(""),
    [busy, setBusy] = useState(false);
  async function refresh(n) {
    const r = await api("/public/pages/" + encodeURIComponent(slug) + "/wishes?page=" + n, "GET", undefined, headers);
    setItems(r.items);
    setTotal(r.totalPages);
  }
  useEffect(() => {
    setStatus(t.loading);
    refresh(page).then(() => setStatus("")).catch(e => setStatus(e.message));
  }, [page, slug]);
  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    try {
      await api("/public/pages/" + encodeURIComponent(slug) + "/wishes", "POST", Object.fromEntries(new FormData(form)), headers);
      form.reset();
      setPage(1);
      await refresh(1);
      setStatus(t.sent);
    } catch (e) {
      setStatus(e.message);
    } finally {
      setBusy(false);
    }
  }
  return <section className="chapter">
      <h2>
        {t.wishes}
      </h2>
      <div className="wall">
        {items.map(w => <blockquote key={w._id}>
          {w.emoji}
          {w.message}
          <cite>
            {w.name}
          </cite>
        </blockquote>)}
      </div>
      {!items.length && !status && <p>
        {t.empty}
      </p>}
      {total > 1 && <div className="actions">
        <button disabled={page <= 1} onClick={() => setPage(page - 1)}>
          {t.prev}
        </button>
        <button disabled={page >= total} onClick={() => setPage(page + 1)}>
          {t.next}
        </button>
      </div>}
      <form onSubmit={submit}>
        <h3>
          {t.add}
        </h3>
        <label>
          {t.name}
          <input name="name" maxLength={40} required />
        </label>
        <label>
          {t.note}
          <textarea name="message" maxLength={280} required />
        </label>
        <label>
          {t.emoji}
          <select name="emoji">
            {["💌", "🎉", "✨", "🌷", "❤️"].map(x => <option key={x}>
              {x}
            </option>)}
          </select>
        </label>
        <button disabled={busy}>
          {t.send}
        </button>
        <output>
          {status}
        </output>
      </form>
    </section>;
}
