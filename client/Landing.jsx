import React, { useState } from "react";
import { catalogue, samples } from "../shared/samples.js";
import Story from "./story/Story.jsx";
export function Templates({
  compact = false
}) {
  const [active, setActive] = useState(null);
  const [first, setFirst] = useState(0);
  const display = catalogue.map((_, offset) => (offset + first) % catalogue.length);
  return <section className="shell">
      <div className="sectionhead">
        <div>
          <p className="eyebrow">The collection</p>
          <h2>Choose your atmosphere.</h2>
        </div>
        {compact && <div className="actions"><button className="sub" aria-label="Previous template" onClick={() => setFirst((first + 2) % 3)}>‹</button><button className="sub" aria-label="Next template" onClick={() => setFirst((first + 1) % 3)}>›</button></div>}
        {compact && <a href="/templates">All templates ↗</a>}
      </div>
      <div className="collection">
        {display.map(i => {const t = catalogue[i]; return <article key={t.key}>
          <button className={"cover cover" + i} onClick={() => setActive(i)} aria-label={"Preview " + t.name}>
            <span className="cover-symbol">
              {["✺", "❀", "❖"][i]}
            </span>
            <em>
              {samples[i].recipient.name}
            </em>
          </button>
          <h3>
            {t.name}
          </h3>
          <p>
            {t.description}
          </p>
          <a href={"/w/" + samples[i].slug}>Open sample ↗</a>
        </article>;})}
      </div>
      {active !== null && <dialog open className="fullpreview">
        <button className="exit" autoFocus onClick={() => setActive(null)}>Close preview</button>
        <Story p={samples[active]} />
      </dialog>}
    </section>;
}
export default function Landing() {
  return <>
      <main className="shell landing">
        <section className="landinghero">
          <div className="hero-copy">
            <p className="eyebrow"><span className="dot" /> Personal occasion studio</p>
            <h1>A little world<br />for <em>your person.</em></h1>
            <p>Turn photos, memories and a few words into a page they can open, play and keep.</p>
            <div className="actions">
              <a className="btn" href="/create">Create a surprise ↗</a>
              <a className="textlink" href="/w/riya-midnight">Open a birthday sample</a>
            </div>
          </div>
          <div className="postcard">
            <img src="/samples/china.jpg" alt="Sunlight across a lake and a distant pavilion" />
            <div className="stamp">✹</div>
            <div className="cardnote">
              <small>A LETTER FOR</small>
              <strong>Riya</strong>
              <span>With love, Arjun</span>
            </div>
          </div>
        </section>
      </main>
      <Templates compact />
      <section className="shell">
        <h2>From a memory to a link.</h2>
        <div className="how">
          {[["01", "Write the letter", "Choose an occasion and tell your story."], ["02", "Set the scene", "Add photos, select a theme and preview the page."], ["03", "Send the surprise", "Share the link or let them scan the QR."]].map(([n, h, b]) => <div key={n}>
            <small>
              {n}
            </small>
            <h3>
              {h}
            </h3>
            <p>
              {b}
            </p>
          </div>)}
        </div>
        <blockquote className="quote">“It felt like finding a handwritten note inside our photo album.”<cite>Illustrative recipient testimonial</cite></blockquote>
        <h2>Before you begin</h2>
        <details>
          <summary>Does the recipient need an account?</summary>
          <p>No. They open the link and enter a password only if you set one.</p>
        </details>
        <details>
          <summary>Can I change a published keepsake?</summary>
          <p>Yes. Edit your page from the dashboard. The link stays the same.</p>
        </details>
        <a className="btn" href="/create">Make your first keepsake ↗</a>
      </section>
    </>;
}
