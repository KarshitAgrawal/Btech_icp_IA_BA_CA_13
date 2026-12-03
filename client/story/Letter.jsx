import React, { useEffect, useRef, useState } from "react";
export default function Letter({
  text,
  instant
}) {
  const el = useRef(null),
    [length, setLength] = useState(0);
  // Grapheme segmentation keeps Hindi vowel signs and emoji attached to their letter.
  const units = React.useMemo(() => Array.from(new Intl.Segmenter(undefined, {
    granularity: "grapheme"
  }).segment(text), v => v.segment), [text]);
  useEffect(() => {
    if (instant) return;
    let clock;
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      watch.disconnect();
      let i = 0;
      clock = setInterval(() => {
        i += Math.max(1, Math.ceil(units.length / 120));
        setLength(i);
        if (i >= units.length) clearInterval(clock);
      }, 28);
    });
    watch.observe(el.current);
    return () => {
      watch.disconnect();
      clearInterval(clock);
    };
  }, [units, instant]);
  return <span ref={el} aria-label={text}>
      {instant ? text : units.slice(0, length).join("") || "\u00a0"}
    </span>;
}
