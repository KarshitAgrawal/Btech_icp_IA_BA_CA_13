import React, { useEffect, useRef, useState } from "react";
import { motion, MotionConfig, useReducedMotion, useScroll, useTransform } from "framer-motion";
import Lenis from "lenis";
import en from "../../locales/en.json";
import hi from "../../locales/hi.json";
import hinglish from "../../locales/hinglish.json";
import { delivery } from "../api.js";
import { celebrate, useMusic } from "./effects.js";
import Letter from "./Letter.jsx";
import Wall from "./Wall.jsx";
import "./story.css";
const dictionaries = {
  ENGLISH: en,
  HINDI: hi,
  HINGLISH: hinglish
};
const registry = {
  "neon-night": ["words", "gallery", "memories"],
  "pastel-dream": ["gallery", "words", "memories"],
  "royal-gold": ["words", "memories", "gallery"]
};
function Clip({
  m,
  t
}) {
  const ref = useRef(null);
  useEffect(() => {
    const v = ref.current;
    const ob = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) v.play().catch(() => {});else v.pause();
    }, {
      threshold: .5
    });
    ob.observe(v);
    return () => ob.disconnect();
  }, []);
  return <figure>
      <video ref={ref} controls muted playsInline preload="none" aria-label={t.video} src={m.url} />
      <figcaption>
        {m.caption}
      </figcaption>
    </figure>;
}
export default function Story({
  p,
  preview = false,
  slug = "",
  headers = {}
}) {
  const t = dictionaries[p.language] || en,
    theme = p.theme.templateId,
    photos = p.media.filter(m => m.type === "image"),
    clips = p.media.filter(m => m.type === "video");
  const name = p.recipient.nickname || p.recipient.name || "…",
    title = p.occasion === "CUSTOM" ? p.customOccasionLabel : t[p.occasion.toLowerCase()];
  const [started, setStarted] = useState(preview),
    [light, setLight] = useState(null),
    [gift, setGift] = useState(false),
    [shared, setShared] = useState("");
  const [music, setMusic] = useMusic(p.theme.music);
  const reduced = useReducedMotion(),
    hero = useRef(null);
  const {
      scrollYProgress
    } = useScroll(),
    back = useTransform(scrollYProgress, [0, 1], [0, 320]),
    mid = useTransform(scrollYProgress, [0, 1], [0, 130]);
  useEffect(() => {
    if (preview || reduced || !started) return;
    const lenis = new Lenis({
      autoRaf: true,
      anchors: true
    });
    return () => lenis.destroy();
  }, [started, preview, reduced]);
  useEffect(() => {
    function escape(e) {
      if (e.key === "Escape") setLight(null);
    }
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, []);
  const decoration = p.occasion === "BIRTHDAY" ? "✶" : p.occasion === "ANNIVERSARY" || p.occasion === "WEDDING" ? "♥" : "✧";
  const blocks = {
    words: <section className="chapter letter">
      <small>✉</small>
      <h2>
        {t.words}
      </h2>
      {p.messages.map((m, i) => <p className={p.theme.font === "Handwriting" ? "hand" : ""} key={i}>
        <Letter text={m} instant={preview || reduced} />
      </p>)}
      <cite>
        {t.from}
        {p.from}
      </cite>
    </section>,
    gallery: photos.length > 0 && <section className="chapter">
      <h2>
        {t.gallery}
      </h2>
      <div className={"album " + (photos.length === 1 ? "single" : "")}>
        {photos.map((m, i) => <motion.figure key={m.id} initial={preview || reduced ? false : {
          opacity: 0,
          y: 25
        }} whileInView={{
          opacity: 1,
          y: 0
        }} transition={{
          delay: i % 3 * .08
        }} viewport={{
          once: true
        }}>
          <button className="photo" onClick={() => setLight(m)} aria-label={m.caption || t.gallery}>
            <img loading="lazy" src={delivery(m.url)} alt={m.caption || t.gallery} />
          </button>
          {m.caption && <figcaption>
            {m.caption}
          </figcaption>}
        </motion.figure>)}
      </div>
    </section>,
    memories: p.memories.length > 0 && <section className="chapter">
      <h2>
        {t.memories}
      </h2>
      <ol className="timeline">
        {p.memories.map((m, i) => <motion.li key={i} initial={preview || reduced ? false : {
          x: -18,
          opacity: 0
        }} whileInView={{
          x: 0,
          opacity: 1
        }} viewport={{
          once: true
        }}>
          <time>
            {m.date}
          </time>
          <h3>
            {m.title}
          </h3>
          {photos.find(x => x.id === m.mediaId) && <img loading="lazy" src={delivery(photos.find(x => x.id === m.mediaId).url, 480)} alt={m.title} />}
          <p>
            {m.description}
          </p>
        </motion.li>)}
      </ol>
    </section>
  };
  async function share() {
    try {
      if (navigator.share) await navigator.share({
        url: location.href
      });else {
        await navigator.clipboard.writeText(location.href);
        setShared(location.href);
      }
    } catch {
      setShared(location.href);
    }
  }
  return <MotionConfig reducedMotion="user">
      <article lang={p.language === "HINDI" ? "hi" : p.language === "HINGLISH" ? "hi-Latn" : "en"} className={"story " + theme + (preview ? " mini" : "")} style={{
      "--accent": p.theme.accent
    }}>
        {!started ? <div className="intro">
          <span className="seal">
            {decoration}
          </span>
          <p>
            {t.intro}
          </p>
          <h1>
            {[...name].map((c, i) => <motion.span key={i} initial={reduced ? false : {
            opacity: 0,
            y: 12
          }} animate={{
            opacity: 1,
            y: 0
          }} transition={{
            delay: Math.min(i * .08, 1.3)
          }}>
              {c}
            </motion.span>)}
          </h1>
          <button onClick={() => {
          setStarted(true);
          setMusic(p.theme.music !== "Off");
        }}>{t.begin} ↗</button>
        </div> : <>
          {!preview && <motion.div className="read-progress" style={{
          scaleX: scrollYProgress
        }} />}
          <header className="storyhero" ref={hero} onPointerMove={e => {
          if (!reduced && !preview) hero.current.style.setProperty("--tilt", (e.clientX / window.innerWidth - .5) * 16 + "px");
        }}>
            <motion.div className="backdrop" style={{
            y: preview || reduced ? 0 : back
          }} />
            <motion.div className="orbit" aria-hidden style={{
            y: preview || reduced ? 0 : mid
          }}>
              {decoration}
              <i>
                {decoration}
              </i>
            </motion.div>
            <div className="herotype">
              <div className="seal">
                {p.occasion === "BIRTHDAY" ? "🎂" : decoration}
              </div>
              <p>
                {title}
              </p>
              <h1>
                {name}
              </h1>
              <small>
                {p.occasionDate}
                {p.from && "· " + t.from + " " + p.from}
              </small>
            </div>
          </header>
          {!preview && p.theme.music !== "Off" && <button className="music" onClick={() => setMusic(!music)}>
            {music ? "♫ " + t.mute : "♪ " + t.music}
          </button>}
          {(registry[theme] || registry["neon-night"]).map(k => <React.Fragment key={k}>
            {blocks[k]}
          </React.Fragment>)}
          {clips.length > 0 && <section className="chapter">
            <h2>
              {t.video}
            </h2>
            {clips.map(m => <Clip key={m.id} m={m} t={t} />)}
          </section>}
          {p.settings.wishesWall && slug && !preview && <Wall slug={slug} t={t} headers={headers} />}
          <section className="chapter finale">
            <span className="seal">✧</span>
            <h2>
              {gift ? t.gift : t.finale}
            </h2>
            <button onClick={() => {
            setGift(true);
            celebrate();
          }}>{t.open} ✧</button>
            {!preview && <div className="actions">
              <button onClick={() => {
              setStarted(false);
              setGift(false);
              setMusic(false);
              window.scrollTo(0, 0);
            }}>
                {t.replay}
              </button>
              <button onClick={share}>
                {t.share}
              </button>
            </div>}
            <output>
              {shared}
            </output>
          </section>
          <footer>
            {t.footer}
            {p.settings.showViews && p.views != null ? " · " + p.views + " " + t.views : ""}
          </footer>
        </>}
        {light && <dialog className="lightbox" open onClick={() => setLight(null)}>
          <button autoFocus>
            {t.close}
          </button>
          <img src={delivery(light.url, 1600)} alt={light.caption} />
          <p>
            {light.caption}
          </p>
        </dialog>}
      </article>
    </MotionConfig>;
}
