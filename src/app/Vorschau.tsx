"use client";
import { useEffect, useRef, useState } from "react";

export default function Vorschau() {
  const film = useRef<HTMLVideoElement>(null);
  const [stumm, setStumm] = useState(true);
  useEffect(() => {
    const video = film.current!;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      video.play().catch(() => {});
    }
    const stop = (event: Event) => {
      if (event.target instanceof HTMLVideoElement && event.target !== video) video.pause();
    };
    document.addEventListener("play", stop, true);
    return () => document.removeEventListener("play", stop, true);
  }, []);

  function ton() {
    const video = film.current!;
    if (!video.muted) {
      video.muted = true;
      return;
    }
    video.currentTime = 0;
    video.muted = false;
    video.play().catch(() => { video.muted = true; });
  }

  return <>
    <video ref={film} className="kurzfilm" controls muted loop playsInline preload="metadata"
      poster="/film/beispiel-buch.webp" src="/film/emma.mp4"
      aria-label="Emma im goldenen Buch des Weihnachtsmanns"
      onVolumeChange={e => setStumm(e.currentTarget.muted)} />
    <button className="knopf-hell" type="button" onClick={ton}
      style={{marginTop: 6, cursor:"pointer", minHeight:44}}>
      {stumm ? "Mit Ton erleben" : "Ton ausschalten"}
    </button>
  </>;
}
