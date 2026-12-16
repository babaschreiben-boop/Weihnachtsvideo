"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Stand = {
  status: "neu" | "in_arbeit" | "kopiere" | "fertig" | "fehler" | "unbekannt";
  vorname?: string;
  videoUrl?: string | null;
  downloadUrl?: string | null;
  loeschenAm?: string;
};

export default function VideoStatus({ id }: { id: string }) {
  const [stand, setStand] = useState<Stand | null>(null);

  useEffect(() => {
    let aktiv = true;
    let timer: ReturnType<typeof setTimeout>;
    async function frage() {
      try {
        const antwort = await fetch(`/api/status/${id}`, { cache: "no-store" });
        const daten: Stand = await antwort.json();
        if (!aktiv) return;
        setStand(daten);
        if (daten.status === "neu" || daten.status === "in_arbeit" || daten.status === "kopiere") timer = setTimeout(frage, 5000);
      } catch {
        if (aktiv) timer = setTimeout(frage, 8000);
      }
    }
    frage();
    return () => { aktiv = false; clearTimeout(timer); };
  }, [id]);

  if (!stand) return <section className="karte danke"><p className="danke-symbol">⏳</p><p>Einen Moment…</p></section>;

  if (stand.status === "unbekannt") {
    return (
      <section className="karte danke">
        <p className="danke-symbol" aria-hidden>🔍</p>
        <h1>Video nicht gefunden</h1>
        <p>Dieses Video gibt es nicht (mehr). Videos werden nach 30 Tagen automatisch gelöscht.</p>
        <Link href="/" className="knopf-haupt">Zur Startseite</Link>
      </section>
    );
  }

  if (stand.status === "fehler") {
    return (
      <section className="karte danke">
        <p className="danke-symbol" aria-hidden>😔</p>
        <h1>Da ist etwas schiefgegangen</h1>
        <p>Die Wichtel konnten das Video leider nicht fertigstellen. Bitte melde dich bei uns, wir kümmern uns darum.</p>
      </section>
    );
  }

  if (stand.status === "fertig" && stand.videoUrl) {
    const datum = stand.loeschenAm ? new Date(stand.loeschenAm).toLocaleDateString("de-DE") : null;
    return (
      <section className="karte video-fertig">
        <h1>🎄 Das Video für {stand.vorname} ist fertig!</h1>
        <video src={stand.videoUrl} controls playsInline preload="metadata" className="video-player" />
        <a href={stand.downloadUrl ?? stand.videoUrl} download className="knopf-haupt">⬇️ Video herunterladen</a>
        {datum && <p className="hinweis">Bitte lade das Video bis zum {datum} herunter. Danach wird es aus Datenschutzgründen automatisch gelöscht.</p>}
      </section>
    );
  }

  return (
    <section className="karte danke">
      <p className="danke-symbol wackeln" aria-hidden>🎅</p>
      <h1>Vielen Dank!</h1>
      <p>
        {stand.status === "neu"
          ? `Der Weihnachtsmann spricht gerade seine Botschaft für ${stand.vorname} ein…`
          : stand.status === "kopiere"
            ? `Fast geschafft! Die Wichtel packen das Video für ${stand.vorname} ein…`
            : `Die Wichtel schneiden gerade das Video für ${stand.vorname} zusammen…`}
      </p>
      <p className="hinweis">Das dauert meist ein bis drei Minuten.</p>
      <div className="lade-balken" aria-hidden><span /></div>
      <p className="hinweis">Du kannst diese Seite offen lassen, sie aktualisiert sich von selbst. Wir schicken dir den Link außerdem per E-Mail.</p>
    </section>
  );
}
