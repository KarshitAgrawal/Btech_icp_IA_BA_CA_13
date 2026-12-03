import React from "react";
import { occasions, languages } from "../../shared/rules.js";
import Media from "./Media.jsx";
export const steps = ["Occasion", "Recipient", "Words & language", "Media", "Style", "Review"];
export function stepIssue(step, p) {
  if (step === 0 && p.occasion === "CUSTOM" && !p.customOccasionLabel.trim()) return "Give your custom occasion a name.";
  if (step === 1 && !p.recipient.name.trim()) return "Enter a recipient name.";
  if (step === 2 && (!p.messages.length || p.messages.some(x => !x.trim()) || p.memories.some(x => !x.title.trim()))) return "Write a message and title each memory.";
  if (step === 3 && !p.media.some(m => m.type === "image")) return "Add at least one image.";
  return "";
}
function Text({
  label,
  value = "",
  change,
  limit = 80,
  ...props
}) {
  return <label>
      {label}
      <input value={value ?? ""} maxLength={limit} onChange={e => change(e.target.value)} {...props} />
    </label>;
}
function Select({
  label,
  value,
  options,
  change
}) {
  return <label>
      {label}
      <select value={value} onChange={e => change(e.target.value)}>
        {options.map(opt => <option key={opt}>
          {opt}
        </option>)}
      </select>
    </label>;
}
function localTime(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  return new Date(+d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}
export default function Fields({
  step,
  p,
  update,
  templates,
  password,
  setPassword
}) {
  const set = (key, value) => update({
    ...p,
    [key]: value
  });
  const nested = (group, key, value) => set(group, {
    ...p[group],
    [key]: value
  });
  function memory(i, key, value) {
    set("memories", p.memories.map((m, j) => i === j ? {
      ...m,
      [key]: value
    } : m));
  }
  switch (step) {
    case 0:
      return <>
      <Select label="Occasion" value={p.occasion} options={occasions} change={v => set("occasion", v)} />
      {p.occasion === "CUSTOM" && <Text label="Custom occasion" limit={60} value={p.customOccasionLabel} change={v => set("customOccasionLabel", v)} />}
      <Text type="date" label="Occasion date" value={p.occasionDate} change={v => set("occasionDate", v)} />
      <Text type="datetime-local" label="Reveal at (your local time, optional)" value={localTime(p.revealAt)} change={v => set("revealAt", v ? new Date(v).toISOString() : null)} />
    </>;
    case 1:
      return <>
      {[["name", "Recipient name", 40], ["nickname", "Nickname", 40], ["relation", "Relationship", 60]].map(([k, l, n]) => <Text key={k} label={l} limit={n} value={p.recipient[k]} change={v => nested("recipient", k, v)} />)}
      <Text label="From" value={p.from} change={v => set("from", v)} />
    </>;
    case 2:
      return <>
      <Select label="Page language" value={p.language} options={languages} change={v => set("language", v)} />
      {p.messages.map((m, i) => <div key={i}>
        <label>Message {i + 1}<textarea maxLength={600} value={m} onChange={e => set("messages", p.messages.map((a, j) => j === i ? e.target.value : a))} /><small>{m.length}/600</small></label>
        {p.messages.length > 1 && <button className="sub" onClick={() => set("messages", p.messages.filter((_, j) => i !== j))}>Remove message</button>}
      </div>)}
      {p.messages.length < 5 && <button className="sub" onClick={() => set("messages", [...p.messages, ""])}>+ Message</button>}
      {p.memories.map((m, i) => <fieldset key={i}>
        <legend>Memory {i + 1}</legend>
        <Text label="Title" value={m.title} change={v => memory(i, "title", v)} />
        <Text label="Date" type="date" value={m.date} change={v => memory(i, "date", v)} />
        <Text label="Description" limit={300} value={m.description} change={v => memory(i, "description", v)} />
        <label>Memory photo<select value={m.mediaId} onChange={e => memory(i, "mediaId", e.target.value)}>
            <option value="">None</option>
            {p.media.filter(x => x.type === "image").map((x, j) => <option key={x.id} value={x.id}>
              {x.caption || "Photo " + (j + 1)}
            </option>)}
          </select></label>
        <button className="sub" onClick={() => set("memories", p.memories.filter((_, j) => j !== i))}>Remove memory</button>
      </fieldset>)}
      {p.memories.length < 8 && <button className="sub" onClick={() => set("memories", [...p.memories, {
          title: "",
          date: "",
          description: "",
          mediaId: ""
        }])}>+ Dated memory</button>}
    </>;
    case 3:
      return <Media items={p.media} change={v => set("media", v)} />;
    case 4:
      return <>
      <label>Template<select value={p.theme.templateId} onChange={e => {
            const t = templates.find(t => t.key === e.target.value);
            set("theme", {
              ...p.theme,
              templateId: t.key,
              accent: t.defaultPalette[0]
            });
          }}>
          {templates.map(t => <option key={t.key} value={t.key}>
            {t.name}
          </option>)}
        </select></label>
      <Text type="color" label="Accent colour" value={p.theme.accent} change={v => nested("theme", "accent", v)} />
      <Select label="Letter font" options={["Theme default", "Handwriting"]} value={p.theme.font} change={v => nested("theme", "font", v)} />
      <Select label="Background music" options={["Off", "Soft piano", "Music box"]} value={p.theme.music} change={v => nested("theme", "music", v)} />
      <Text type="password" autoComplete="new-password" label={p.hasPassword ? "Replace existing page password (optional)" : "Page password (optional, at least 4 characters)"} limit={72} value={password || ""} change={setPassword} />
      {p.hasPassword && <button className="sub" onClick={() => setPassword("")}>Remove password</button>}
      {[["wishesWall", "Allow wishes"], ["showViews", "Display view count"]].map(([k, l]) => <label className="check" key={k}>
        <input type="checkbox" checked={p.settings[k]} onChange={e => nested("settings", k, e.target.checked)} />
        {l}
      </label>)}
    </>;
    default:
      return <dl className="review">
      {Object.entries({
          Occasion: p.customOccasionLabel && p.occasion === "CUSTOM" ? p.customOccasionLabel : p.occasion,
          Date: p.occasionDate || "Unspecified",
          Reveal: p.revealAt ? new Date(p.revealAt).toLocaleString() : "Immediately",
          Recipient: [p.recipient.name, p.recipient.nickname, p.recipient.relation].filter(Boolean).join(" · "),
          From: p.from || "Unspecified",
          Language: p.language,
          Messages: p.messages.join(" / "),
          Memories: p.memories.map(m => m.title).join(", ") || "None",
          Media: p.media.length + " files",
          Style: [p.theme.templateId, p.theme.accent, p.theme.font, p.theme.music].join(" · "),
          Password: password === undefined ? p.hasPassword ? "Set" : "Off" : password ? "Set" : "Off",
          Wall: p.settings.wishesWall ? "On" : "Off",
          Views: p.settings.showViews ? "Shown" : "Private"
        }).map(([k, v]) => <React.Fragment key={k}>
        <dt>
          {k}
        </dt>
        <dd>
          {v}
        </dd>
      </React.Fragment>)}
    </dl>;
  }
}
