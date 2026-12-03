import React, { useEffect, useState } from "react";
import { api, all, delivery } from "./api.js";
import Share from "./Share.jsx";
export function Dashboard() {
  const [items, setItems] = useState(null),
    [note, setNote] = useState("Loading your pages…"),
    [kit, setKit] = useState("");
  async function load() {
    setItems(await all("/pages/mine"));
    setNote("");
  }
  useEffect(() => {
    load().catch(e => setNote(e.message));
  }, []);
  async function action(p, kind) {
    if (kind === "delete" && !confirm("Delete this keepsake and its unshared uploads?")) return;
    try {
      if (kind === "delete") await api("/pages/" + p._id, "DELETE");else await api("/pages/" + p._id + "/" + kind, "POST");
      await load();
      setNote(kind === "duplicate" ? "Draft duplicated." : "Page updated.");
    } catch (e) {
      setNote(e.message);
    }
  }
  return <main className="shell">
      <div className="sectionhead">
        <div>
          <p className="eyebrow">Creator dashboard</p>
          <h1>My keepsakes.</h1>
        </div>
        <a className="btn" href="/create">Create a surprise ↗</a>
      </div>
      <output>
        {note}
      </output>
      {items?.length === 0 && <div className="panel">
        <h2>Your first letter starts here.</h2>
        <a href="/create">Create a keepsake →</a>
      </div>}
      <div className="cards">
        {items?.map(p => {
        const url = location.origin + "/w/" + encodeURIComponent(p.slug || ""),
          live = ["PUBLISHED", "SCHEDULED"].includes(p.status);
        return <article className="panel card" key={p._id}>
          {p.thumbnailUrl || p.media?.[0]?.type === "image" ? <img src={delivery(p.thumbnailUrl || p.media[0].url, 500)} alt="Keepsake cover" /> : <div className="blankcover">✉</div>}
          <small>{p.occasion} · {p.status}</small>
          <h2>
            {p.recipient?.name || "Untitled draft"}
          </h2>
          <p>{new Date(p.createdAt).toLocaleDateString()} · {p.stats.views} views</p>
          <div className="actions">
            {live && <>
              <a href={url}>Open</a>
              <button className="link" onClick={() => setKit(url)}>Share</button>
            </>}
            {p.status !== "DISABLED" && <>
              <a href={"/pages/" + p._id + "/edit"}>Edit</a>
              <button className="link" onClick={() => action(p, "duplicate")}>Duplicate</button>
            </>}
            <a href={"/pages/" + p._id + "/insights"}>Insights</a>
            {live && <button className="link" onClick={() => action(p, "unpublish")}>Unpublish</button>}
            <button className="link" onClick={() => action(p, "delete")}>Delete</button>
          </div>
        </article>;
      })}
      </div>
      {kit && <Share url={kit} onClose={() => setKit("")} />}
    </main>;
}
export function Insights({
  id
}) {
  const [data, setData] = useState(null),
    [note, setNote] = useState("Loading insights…");
  async function load() {
    setData(await api("/pages/" + id + "/insights"));
    setNote("");
  }
  useEffect(() => {
    load().catch(e => setNote(e.message));
  }, [id]);
  async function remove(w) {
    try {
      await api("/pages/" + id + "/wishes/" + w, "DELETE");
      await load();
      setNote("Wish deleted.");
    } catch (e) {
      setNote(e.message);
    }
  }
  return <main className="shell">
      <a href="/dashboard">← Dashboard</a>
      <h1>Page insights.</h1>
      <output>
        {note}
      </output>
      {data && <>
        <div className="how">
          {Object.entries({
          Views: data.views,
          "Unique visitors": data.uniqueViews,
          Wishes: data.wishes
        }).map(([k, v]) => <div key={k}>
            <small>
              {k}
            </small>
            <h2>
              {v}
            </h2>
          </div>)}
        </div>
        <h2>Views by day</h2>
        {!data.days.length && <p>No visits yet. Share the link to get started.</p>}
        {data.days.map(d => <div key={d._id}>
          {d._id}
          <meter min="0" max={Math.max(...data.days.map(x => x.views))} value={d.views} />
          {d.views}
        </div>)}
        <h2>Wishes</h2>
        {!data.wishesList.length && <p>No wishes yet.</p>}
        {data.wishesList.map(w => <article className="row" key={w._id}>
          <div>
            <b>
              {w.name}
              {w.emoji}
            </b>
            <p>
              {w.message}
            </p>
          </div>
          <button className="sub" onClick={() => remove(w._id)}>Delete</button>
        </article>)}
      </>}
    </main>;
}
export function Admin() {
  const [data, setData] = useState(null),
    [note, setNote] = useState("Loading moderation…");
  async function load() {
    const [stats, pages, users, wishes, templates] = await Promise.all([api("/admin/stats"), ...["pages", "users", "wishes", "templates"].map(k => all("/admin/" + k))]);
    setData({
      stats,
      pages,
      users,
      wishes,
      templates
    });
    setNote("");
  }
  useEffect(() => {
    load().catch(e => setNote(e.message));
  }, []);
  async function act(path, method, body) {
    try {
      await api(path, method, body);
      await load();
      setNote("Updated.");
    } catch (e) {
      setNote(e.message);
    }
  }
  return <main className="shell">
      <h1>Moderation.</h1>
      <output>
        {note}
      </output>
      {data && <>
        <div className="how">
          {Object.entries(data.stats).map(([k, v]) => <div key={k}>
            <small>
              {k}
            </small>
            <h2>
              {v}
            </h2>
          </div>)}
        </div>
        {["pages", "users", "wishes", "templates"].map(k => <section key={k}>
          <h2>
            {k}
          </h2>
          {!data[k].length && <p>No records.</p>}
          <table>
            <tbody>
              {data[k].map(x => <tr key={x._id}>
                <td>
                  {x.recipient?.name || x.name || "Untitled"}
                </td>
                <td>
                  {x.status || x.email || x.message || (x.isActive ? "Active" : "Paused")}
                </td>
                <td>
                  {k === "pages" ? <button className="sub" onClick={() => act("/admin/pages/" + x._id, "PATCH", {
                  disabled: x.status !== "DISABLED"
                })}>
                    {x.status === "DISABLED" ? "Restore offline" : "Disable"}
                  </button> : k === "templates" ? <button className="sub" onClick={() => act("/admin/templates/" + x._id, "PATCH", {
                  isActive: !x.isActive
                })}>
                    {x.isActive ? "Pause" : "Activate"}
                  </button> : k === "wishes" ? <button className="sub" onClick={() => act("/pages/" + x.pageId + "/wishes/" + x._id, "DELETE")}>Delete</button> : x.role}
                </td>
              </tr>)}
            </tbody>
          </table>
        </section>)}
      </>}
    </main>;
}
