"use client";

import { useEffect, useRef, useState } from "react";
import { namenVorschauText } from "@/config/optionen";
import { Symbol } from "@/components/Symbol";

type Zustand = "bereit" | "laedt" | "spielt";

/**
 * "Anhören"-Knopf: Der Weihnachtsmann sagt den Namen des Kindes.
 * Wenn ElevenLabs noch nicht eingerichtet ist, spricht ersatzweise
 * die eingebaute Computerstimme des Browsers (Testmodus).
 */
export default function NamenAnhoeren({ name }: { name: string }) {
  const [zustand, setZustand] = useState<Zustand>("bereit");
  const [meldung, setMeldung] = useState("");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urlRef = useRef<string | null>(null);

  // Aufräumen, wenn das Formular verlassen wird
  useEffect(() => () => {
    audioRef.current?.pause();
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
  }, []);

  function stoppe() {
    audioRef.current?.pause();
    if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
    setZustand("bereit");
  }

  function computerstimme(text: string) {
    if (typeof speechSynthesis === "undefined") {
      setMeldung("Dein Browser kann leider keine Hörprobe abspielen.");
      setZustand("bereit");
      return;
    }
    const satz = new SpeechSynthesisUtterance(text);
    satz.lang = "de-DE";
    satz.pitch = 0.5; // tiefer, etwas mehr "Weihnachtsmann"
    satz.rate = 0.85;
    const deutsch = speechSynthesis.getVoices().find((v) => v.lang.startsWith("de"));
    if (deutsch) satz.voice = deutsch;
    satz.onend = () => setZustand("bereit");
    satz.onerror = () => setZustand("bereit");
    setZustand("spielt");
    speechSynthesis.speak(satz);
    setMeldung("Testmodus: Computerstimme. Die echte Weihnachtsmann-Stimme kommt, sobald ElevenLabs eingerichtet ist.");
  }

  async function abspielen() {
    if (zustand === "spielt") return stoppe();
    setMeldung("");
    const sauber = name.trim();
    if (!sauber) {
      setMeldung("Bitte zuerst den Namen eingeben.");
      return;
    }

    setZustand("laedt");
    try {
      const antwort = await fetch("/api/namen-vorschau", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: sauber }),
      });

      const istJson = antwort.headers.get("content-type")?.includes("json");
      if (!antwort.ok || istJson) {
        const daten = await antwort.json().catch(() => ({}));
        if (daten.testmodus) return computerstimme(daten.text ?? namenVorschauText.replaceAll("{name}", sauber));
        setMeldung(daten.meldung ?? "Die Hörprobe hat leider nicht geklappt.");
        setZustand("bereit");
        return;
      }

      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      urlRef.current = URL.createObjectURL(await antwort.blob());
      const audio = new Audio(urlRef.current);
      audioRef.current = audio;
      audio.onended = () => setZustand("bereit");
      audio.onerror = () => setZustand("bereit");
      setZustand("spielt");
      await audio.play();
    } catch {
      setMeldung("Keine Verbindung. Bitte versuche es noch einmal.");
      setZustand("bereit");
    }
  }

  return (
    <>
      <button
        type="button"
        className="knopf-anhoeren"
        onClick={abspielen}
        disabled={zustand === "laedt"}
        aria-label={zustand === "spielt" ? "Hörprobe stoppen" : "Namen vom Weihnachtsmann anhören"}
      >
        <Symbol name={zustand === "laedt" ? "laden" : zustand === "spielt" ? "halt" : "abspielen"} groesse={16} />
        {zustand === "laedt" ? "Lädt…" : zustand === "spielt" ? "Stopp" : "Anhören"}
      </button>
      {meldung && <p className="hinweis anhoeren-meldung" role="status">{meldung}</p>}
    </>
  );
}
