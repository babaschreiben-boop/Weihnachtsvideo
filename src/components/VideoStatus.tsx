"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { euro, geschwisterpreisCent } from "@/config/preise";
import { Symbol } from "@/components/Symbol";

type Stand = {
  status: "wartet_auf_zahlung" | "neu" | "in_arbeit" | "kopiere" | "fertig" | "fehler" | "unbekannt";
  vorname?: string;
  videoUrl?: string | null;
  downloadUrl?: string | null;
  loeschenAm?: string;
  preisCent?: number | null;
  geschwisterBis?: string | null;
};

function ErneutBezahlen({ id, preisCent }: { id: string; preisCent?: number | null }) {
  const [laedt, setLaedt] = useState(false);
  const [fehler, setFehler] = useState("");
  async function bezahlen() {
    setLaedt(true);
    setFehler("");
    try {
      const antwort = await fetch(`/api/bezahlen/${id}`, { method: "POST" });
      const daten = await antwort.json().catch(() => ({}));
      if (antwort.ok && daten.zahlungsUrl) {
        window.location.href = daten.zahlungsUrl;
        return;
      }
      setFehler(daten.meldung ?? "Das hat leider nicht geklappt.");
    } catch {
      setFehler("Keine Verbindung. Bitte versuche es erneut.");
    }
    setLaedt(false);
  }
  return (
    <>
      <button type="button" className="knopf-haupt" onClick={bezahlen} disabled={laedt}>
        {laedt ? "Einen Moment…" : `Jetzt bezahlen${preisCent ? ` – ${euro(preisCent)}` : ""}`}
      </button>
      {fehler && <p className="server-fehler" role="alert">{fehler}</p>}
    </>
  );
}

export default function VideoStatus({ id, abgebrochen = false }: { id: string; abgebrochen?: boolean }) {
  const [stand, setStand] = useState<Stand | null>(null);
  const [zahlungsVersuche, setZahlungsVersuche] = useState(0);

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
        // Nach der Rückkehr von Stripe kann die Bestätigung ein paar Sekunden dauern
        if (daten.status === "wartet_auf_zahlung" && !abgebrochen) {
          setZahlungsVersuche((n) => n + 1);
          timer = setTimeout(frage, 3000);
        }
      } catch {
        if (aktiv) timer = setTimeout(frage, 8000);
      }
    }
    frage();
    return () => { aktiv = false; clearTimeout(timer); };
  }, [id, abgebrochen]);

  if (!stand) return <section className="karte danke"><p className="danke-symbol">⏳</p><p>Einen Moment…</p></section>;

  if (stand.status === "unbekannt") {
    return (
      <section className="karte danke">
        <p className="danke-symbol"><Symbol name="stern" groesse={56} /></p>
        <h1>Video nicht gefunden</h1>
        <p>Dieses Video gibt es nicht (mehr). Videos werden nach 30 Tagen automatisch gelöscht.</p>
        <Link href="/" className="knopf-haupt">Zur Startseite</Link>
      </section>
    );
  }

  if (stand.status === "wartet_auf_zahlung") {
    // Direkt nach der Zahlung kurz warten, bis Stripe sie bestätigt hat
    if (!abgebrochen && zahlungsVersuche < 10) {
      return <section className="karte danke"><p className="danke-symbol wackeln"><Symbol name="laden" groesse={48} /></p><p>Zahlung wird bestätigt…</p></section>;
    }
    return (
      <section className="karte danke">
        <p className="danke-symbol"><Symbol name="stern" groesse={56} /></p>
        <h1>Fast geschafft!</h1>
        <p>
          {abgebrochen ? "Die Bezahlung wurde abgebrochen. " : "Wir haben noch keine Zahlung erhalten. "}
          Deine Angaben für {stand.vorname} sind gespeichert. Sobald die Zahlung da ist, beginnt der Weihnachtsmann mit dem Video.
        </p>
        <ErneutBezahlen id={id} preisCent={stand.preisCent} />
        <p className="hinweis">Ohne Zahlung werden deine Angaben und Fotos nach 24 Stunden automatisch gelöscht.</p>
      </section>
    );
  }

  if (stand.status === "fehler") {
    return (
      <section className="karte danke">
        <p className="danke-symbol"><Symbol name="stern" groesse={56} /></p>
        <h1>Da ist etwas schiefgegangen</h1>
        <p>Die Wichtel konnten das Video leider nicht fertigstellen. Bitte melde dich bei uns, wir kümmern uns darum.</p>
      </section>
    );
  }

  if (stand.status === "fertig" && stand.videoUrl) {
    const datum = stand.loeschenAm ? new Date(stand.loeschenAm).toLocaleDateString("de-DE") : null;
    return (
      <section className="karte video-fertig">
        <h1>Das Video für {stand.vorname} ist fertig!</h1>
        <video src={stand.videoUrl} controls playsInline preload="metadata" className="video-player" />
        <a href={stand.downloadUrl ?? stand.videoUrl} download className="knopf-haupt">⬇️ Video herunterladen</a>
        {datum && <p className="hinweis">Bitte lade das Video bis zum {datum} herunter. Danach wird es aus Datenschutzgründen automatisch gelöscht.</p>}
        {stand.geschwisterBis && new Date(stand.geschwisterBis) > new Date() && (
          <div className="geschwister-box">
            <strong>Noch ein Kind in der Familie?</strong>
            <p>Jedes weitere Video kostet nur <strong>{euro(geschwisterpreisCent)}</strong> (bis zum {new Date(stand.geschwisterBis).toLocaleDateString("de-DE")}).</p>
            <Link href={`/?geschwister=${id}#bestellen`} className="knopf-zweit">Video für Geschwister bestellen</Link>
          </div>
        )}
      </section>
    );
  }

  return (
    <section className="karte danke">
      <p className="danke-symbol wackeln"><Symbol name="stern" groesse={56} /></p>
      <h1>Vielen Dank, das hat geklappt!</h1>
      <p>
        {stand.status === "neu"
          ? `Der Weihnachtsmann spricht gerade seine Botschaft für ${stand.vorname} ein…`
          : stand.status === "kopiere"
            ? `Fast geschafft! Die Wichtel packen das Video für ${stand.vorname} ein…`
            : `Die Wichtel schneiden gerade das Video für ${stand.vorname} zusammen…`}
      </p>
      <p className="hinweis">Das dauert meist fünf bis zehn Minuten. Du bekommst auch eine E-Mail, sobald der Film fertig ist.</p>
      <div className="lade-balken" aria-hidden><span /></div>
      <p className="hinweis">Du kannst diese Seite offen lassen, sie aktualisiert sich von selbst. Wir schicken dir den Link außerdem per E-Mail.</p>
    </section>
  );
}
