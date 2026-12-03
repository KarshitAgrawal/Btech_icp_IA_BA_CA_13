import React, { useRef, useState } from "react";
import { api, delivery } from "../api.js";
import { countIssue, mediaIssue } from "../../shared/rules.js";
async function inspect(file) {
  const mime = file.type.toLowerCase();
  const image = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"].includes(mime) || !mime && /\.hei[cf]$/i.test(file.name);
  const type = image ? "image" : mime === "video/mp4" ? "video" : "other";
  let issue = mediaIssue(type, file.size);
  if (issue) throw Error(issue);
  if (type === "video") {
    const url = URL.createObjectURL(file);
    try {
      const duration = await new Promise((resolve, reject) => {
        const v = document.createElement("video");
        v.preload = "metadata";
        v.onloadedmetadata = () => resolve(v.duration);
        v.onerror = () => reject(Error("Could not read MP4 duration."));
        v.src = url;
      });
      if (!Number.isFinite(duration) || mediaIssue(type, file.size, duration)) throw Error("Choose an MP4 of at most 60 seconds.");
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  return type;
}
async function compress(file) {
  try {
    const bitmap = await createImageBitmap(file),
      scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/webp", .84));
    return blob && blob.size < file.size ? blob : file;
  } catch {
    return file;
  } // Native HEIC decoding varies. Cloudinary handles the original.
}
function send(endpoint, params, file, progress) {
  return new Promise((resolve, reject) => {
    const data = new FormData();
    Object.entries(params).forEach(([k, v]) => data.append(k, v));
    data.append("file", file);
    const xhr = new XMLHttpRequest();
    xhr.open("POST", endpoint);
    xhr.responseType = "json";
    xhr.timeout = 180000;
    xhr.upload.onprogress = e => {
      if (e.lengthComputable) progress(Math.round(100 * e.loaded / e.total));
    };
    xhr.onerror = xhr.ontimeout = () => reject(Error("Upload interrupted. Please retry."));
    xhr.onload = () => xhr.status < 300 ? resolve(xhr.response) : reject(Error(xhr.response?.error?.message || "Upload failed."));
    xhr.send(data);
  });
}
export default function Media({
  items,
  change
}) {
  const [busy, setBusy] = useState(false),
    [progress, setProgress] = useState(0),
    [note, setNote] = useState(""),
    drag = useRef(null),
    picker = useRef(null);
  async function add(files) {
    if (busy) return;
    setBusy(true);
    let working = [...items];
    try {
      for (const file of files) {
        setProgress(0);
        setNote(file.name);
        const type = await inspect(file),
          issue = countIssue([...working, {
            type
          }]);
        if (issue) throw Error(issue);
        const signed = await api("/uploads/sign", "POST", {
          type
        });
        const blob = type === "image" ? await compress(file) : file;
        const uploaded = await send(signed.endpoint, signed.params, blob, setProgress);
        const media = await api("/media", "POST", {
          type,
          publicId: uploaded.public_id
        });
        working = [...working, media];
        change(working);
      }
      setNote("Uploads complete.");
    } catch (e) {
      setNote(e.message);
    } finally {
      setBusy(false);
      if (picker.current) picker.current.value = "";
    }
  }
  function move(a, b) {
    if (a === null || a === b || b < 0 || b >= items.length) return;
    const copy = [...items];
    copy.splice(b, 0, copy.splice(a, 1)[0]);
    change(copy);
  }
  return <fieldset disabled={busy}>
      <legend>Photos & video</legend>
      <div className="drop" onDragOver={e => e.preventDefault()} onDrop={e => {
      e.preventDefault();
      add(e.dataTransfer.files);
    }}>
        <label>Drop files here or browse<input ref={picker} type="file" multiple accept=".jpg,.jpeg,.png,.webp,.heic,.heif,.mp4" onChange={e => add(Array.from(e.target.files))} /></label>
        <small>15 images up to 8 MB each · 2 MP4 clips up to 50 MB and 60 seconds each</small>
      </div>
      {busy && <progress value={progress} max="100" />}
      <output>
        {note}
      </output>
      {items.map((m, i) => <div key={m.id} className="media-row" draggable onDragStart={() => drag.current = i} onDragOver={e => e.preventDefault()} onDrop={e => {
      e.preventDefault();
      move(drag.current, i);
      drag.current = null;
    }}>
        {m.type === "image" ? <img src={delivery(m.url, 160)} alt={m.caption || "Uploaded photo"} /> : <video src={m.url} preload="metadata" />}
        <label>Caption<input maxLength={160} value={m.caption} onChange={e => change(items.map((a, j) => i === j ? {
          ...a,
          caption: e.target.value
        } : a))} /></label>
        <div className="actions">
          <button type="button" onClick={() => move(i, i - 1)} disabled={!i}>↑</button>
          <button type="button" onClick={() => move(i, i + 1)} disabled={i === items.length - 1}>↓</button>
          <button type="button" className="sub" onClick={() => change(items.filter((_, j) => j !== i))}>Remove</button>
        </div>
      </div>)}
    </fieldset>;
}
