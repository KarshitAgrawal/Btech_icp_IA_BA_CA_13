import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
export default function Share({
  url,
  initialQR,
  onClose
}) {
  const [qr, setQR] = useState(initialQR || ""),
    [note, setNote] = useState("");
  useEffect(() => {
    QRCode.toDataURL(url, {
      width: 360,
      margin: 2
    }).then(setQR).catch(e => setNote(e.message));
  }, [url]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setNote("Link copied.");
    } catch {
      setNote("Select the link above and copy it manually.");
    }
  }
  async function instagram() {
    try {
      if (navigator.share) await navigator.share({
        title: "A keepsake for you",
        url
      });else {
        await copy();
        setNote("Copy the link and paste it into an Instagram message.");
      }
    } catch (e) {
      if (e.name !== "AbortError") setNote(e.message);
    }
  }
  return <dialog open className="modal" aria-label="Share your keepsake">
      <button className="sub close" onClick={onClose}>Close</button>
      <h2>Your keepsake is ready.</h2>
      <a href={url}>
        {url}
      </a>
      {qr && <img width="170" src={qr} alt="Scannable page QR code" />}
      <div className="actions">
        <button onClick={copy}>Copy link</button>
        <a className="btn sub" download="keepsake-qr.png" href={qr}>Download QR</a>
        <a className="btn sub" href={"https://wa.me/?text=" + encodeURIComponent(url)} target="_blank" rel="noreferrer">WhatsApp</a>
        <button className="sub" onClick={instagram}>Instagram / share</button>
      </div>
      <p role="status">
        {note}
      </p>
    </dialog>;
}
