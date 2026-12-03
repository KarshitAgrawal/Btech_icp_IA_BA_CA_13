import { useEffect, useState } from "react";
export function useMusic(track) {
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing || track === "Off") return;
    const audio = new AudioContext();
    audio.resume().catch(() => setPlaying(false));
    const notes = track === "Music box" ? [523, 659, 784, 659, 587, 698] : [262, 330, 392, 494, 392, 330];
    let step = 0;
    function play() {
      const voice = audio.createOscillator(),
        gain = audio.createGain(),
        t = audio.currentTime;
      voice.type = track === "Music box" ? "sine" : "triangle";
      voice.frequency.value = notes[step++ % notes.length];
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.exponentialRampToValueAtTime(0.055, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 1);
      voice.connect(gain).connect(audio.destination);
      voice.start();
      voice.stop(t + 1.1);
    }
    play();
    const clock = setInterval(play, 720);
    return () => {
      clearInterval(clock);
      audio.close();
    };
  }, [playing, track]);
  return [playing, setPlaying];
}
export async function celebrate() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const {
    default: confetti
  } = await import("canvas-confetti");
  confetti({
    particleCount: 95,
    spread: 72,
    origin: {
      y: .7
    },
    disableForReducedMotion: true
  });
}
