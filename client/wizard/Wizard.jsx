import React, { useEffect, useRef, useState } from "react";
import { api, all } from "../api.js";
import { emptyPage, publishIssue } from "../../shared/rules.js";
import Fields, { steps, stepIssue } from "./Fields.jsx";
import Story from "../story/Story.jsx";
import { celebrate } from "../story/effects.js";
import Share from "../Share.jsx";
export default function Wizard({
  id,
  user,
  review
}) {
  const [p, setP] = useState(null),
    [step, setStep] = useState(review ? 5 : 0),
    [templates, setTemplates] = useState([]),
    [password, setPassword] = useState(undefined);
  const [status, setStatus] = useState("Opening your studio…"),
    [mobile, setMobile] = useState(false),
    [kit, setKit] = useState(null),
    [busy, setBusy] = useState(false);
  const queue = useRef(Promise.resolve()),
    timer = useRef(),
    latest = useRef(),
    key = useRef(""),
    pageId = useRef(id),
    seq = useRef(0),
    stepRef = useRef(step);
  useEffect(() => {
    let live = true;
    (async () => {
      const ts = await all("/templates");
      if (!ts.length) throw Error("No active templates. Run the seed or contact the admin.");
      const server = id ? await api("/pages/" + id) : await api("/pages", "POST", {
        theme: {
          ...emptyPage().theme,
          templateId: ts[0].key,
          accent: ts[0].defaultPalette[0]
        }
      });
      if (!live) return;
      pageId.current = server._id;
      key.current = "ks.draft." + user.id + "." + server._id;
      let cached;
      try {
        cached = JSON.parse(localStorage.getItem(key.current));
      } catch {}
      const value = cached?.p || server;
      latest.current = value;
      setTemplates(ts);
      setP(value);
      if (!id) history.replaceState(null, "", "/pages/" + server._id + "/edit");
      if (!review && cached?.step != null) {
        setStep(cached.step);
        stepRef.current = cached.step;
      }
      setStatus(cached ? "Recovered edits from this browser." : "Draft ready.");
      if (cached) schedule(value);
    })().catch(e => setStatus(e.message));
    return () => {
      live = false;
      clearTimeout(timer.current);
    };
  }, [id, user.id]);
  function payload(v, pass) {
    return {
      ...Object.fromEntries(Object.keys(emptyPage()).map(k => [k, v[k]])),
      ...(pass !== undefined ? {
        password: pass
      } : {})
    };
  }
  function save(v, pass) {
    const revision = seq.current;
    const work = queue.current.catch(() => {}).then(async () => {
      const saved = await api("/pages/" + pageId.current, "PATCH", payload(v, pass));
      if (seq.current === revision) {
        localStorage.removeItem(key.current);
        setStatus("Saved to server.");
        if (pass !== undefined) {
          latest.current = {
            ...latest.current,
            hasPassword: saved.hasPassword
          };
          setP(latest.current);
          setPassword(undefined);
        }
      }
      return saved;
    });
    queue.current = work;
    return work;
  }
  function schedule(v) {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => save(v).catch(e => setStatus(e.message)), 850);
  }
  function update(v) {
    latest.current = v;
    seq.current++;
    setP(v);
    localStorage.setItem(key.current, JSON.stringify({
      p: v,
      step: stepRef.current
    }));
    setStatus("Saving…");
    schedule(v);
  }
  function jump(n) {
    stepRef.current = n;
    setStep(n);
    history.replaceState(null, "", n === 5 ? "/create/" + pageId.current + "/review" : "/pages/" + pageId.current + "/edit");
  }
  async function act(action) {
    setBusy(true);
    clearTimeout(timer.current);
    try {
      if (password && password.length < 4) throw Error("Use at least four characters for the page password.");
      if (action === "publish") {
        const issue = publishIssue(p);
        if (issue) throw Error(issue);
      }
      await save(latest.current, password);
      if (action === "publish") {
        const kit = await api("/pages/" + pageId.current + "/publish", "POST");
        setKit(kit);
        celebrate();
      }
    } catch (e) {
      setStatus(e.message);
    } finally {
      setBusy(false);
    }
  }
  if (!p) return <main className="shell">
      <p role="status">
        {status}
      </p>
    </main>;
  return <main className="shell">
      <div className="sectionhead">
        <div>
          <p className="eyebrow">Occasion studio</p>
          <h1>
            {steps[step]}
          </h1>
        </div>
        <a href="/dashboard">My pages ↗</a>
      </div>
      <div className="wizard">
        <section className="panel">
          <div className="stepbar" aria-label={"Step " + (step + 1) + " of 6"}>
            {steps.map((s, i) => <span key={s} className={i <= step ? "done" : ""} />)}
          </div>
          <small>Step {step + 1} of 6</small>
          <Fields {...{
          step,
          p,
          update,
          templates,
          password,
          setPassword
        }} />
          <output aria-live="polite">
            {status}
          </output>
          <div className="actions">
            <button className="sub" disabled={!step || busy} onClick={() => jump(step - 1)}>Back</button>
            <button className="sub" disabled={busy} onClick={() => act("save")}>Save draft</button>
            {step < 5 ? <button onClick={() => {
            const err = stepIssue(step, p);
            if (err) setStatus(err);else jump(step + 1);
          }}>Next →</button> : <button disabled={busy} onClick={() => act("publish")}>
              {busy ? "Saving…" : "Generate page ↗"}
            </button>}
          </div>
          <button className="mobile-preview sub" onClick={() => setMobile(!mobile)}>{mobile ? "Hide" : "Show"} live preview</button>
        </section>
        <aside className={"preview " + (mobile ? "visible" : "")}>
          <div className="eyebrow">Live preview</div>
          <div className="phone">
            <Story p={p} preview />
          </div>
        </aside>
      </div>
      {kit && <Share url={kit.url} initialQR={kit.qrCode} onClose={() => setKit(null)} />}
    </main>;
}
