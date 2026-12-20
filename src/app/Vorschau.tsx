"use client";
/**
 * Beispielvideo oben auf der Startseite.
 *
 * Desktop (unverändert): startet stumm von selbst, Knopf "Mit Ton erleben".
 * Handy (auch Instagram-/Facebook-App-Browser): KEIN Autoplay. Stattdessen ein Vorschaubild mit großem
 * Play-Knopf. Antippen startet das Video sofort MIT Ton, direkt in der Seite (kein erzwungener Vollbildmodus).
 * Das Vorschaubild bleibt sichtbar, bis das Video wirklich läuft.
 */
import { useEffect, useRef, useState } from "react";

/** Muss zur gleichen Abfrage in globals.css passen (.vorschau-start) */
const MOBIL = "(max-width: 760px), (hover: none) and (pointer: coarse)";

export default function Vorschau() {
  const film = useRef<HTMLVideoElement>(null);
  const [stumm, setStumm] = useState(true);
  const [mobil, setMobil] = useState(false);
  const [gestartet, setGestartet] = useState(false);
  const [laedt, setLaedt] = useState(false);

  useEffect(() => {
    const video = film.current!;
    const istMobil = window.matchMedia(MOBIL).matches;
    setMobil(istMobil);
    // Autoplay nur am Desktop – am Handy wartet das Video auf Antippen
    if (!istMobil && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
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

  /** Handy: Antippen → sofort mit Ton abspielen (muss direkt im Klick passieren, sonst blockt der Browser den Ton) */
  function starten() {
    const video = film.current!;
    setLaedt(true);
    video.muted = false;
    video.currentTime = 0;
    video.play().catch(() => {
      // Falls ein Browser Ton trotzdem verweigert: stumm abspielen, Ton über die Steuerleiste
      video.muted = true;
      video.play().catch(() => setLaedt(false));
    });
  }

  const startBild = mobil && !gestartet;

  return <>
    <div className="kurzfilm-rahmen" data-gestartet={gestartet ? "" : undefined}>
      <video ref={film} className="kurzfilm" controls={!startBild} muted loop playsInline preload="metadata"
        {...{ "webkit-playsinline": "true" }}
        poster="/film/beispiel-buch.webp" src="/film/emma.mp4"
        aria-label="Emma im goldenen Buch des Weihnachtsmanns"
        onPlaying={() => { setGestartet(true); setLaedt(false); }}
        onVolumeChange={e => setStumm(e.currentTarget.muted)} />
      {!gestartet && (
        <button type="button" className="vorschau-start" onClick={starten} aria-label="Jetzt Beispielvideo ansehen (mit Ton)">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/film/vorschau-mobil.webp" alt="" />
          <span className={`vorschau-play${laedt ? " laedt" : ""}`} aria-hidden>
            {laedt ? <span className="vorschau-kreis" /> : <svg viewBox="0 0 24 24" width="34" height="34"><path d="M8 5.5v13l11-6.5z" fill="currentColor" /></svg>}
          </span>
          <span className="vorschau-text">Jetzt Beispielvideo ansehen</span>
        </button>
      )}
    </div>
    <button className="knopf-hell vorschau-ton" type="button" onClick={ton}
      style={{marginTop: 6, cursor:"pointer", minHeight:44}}>
      {stumm ? "Mit Ton erleben" : "Ton ausschalten"}
    </button>
  </>;
}
