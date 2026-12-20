"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { alterOptionen, bestellerOptionen, familienfotoOptionen } from "@/config/optionen";
import {
  type Angaben,
  type FotoFeld,
  auswahlFelder,
  fotoFelder,
  pruefeAngaben,
} from "@/lib/bestellung";
import { verkleinereFoto } from "@/lib/foto";
import { kurzWarten, metaEreignis } from "@/lib/meta-pixel";
import { metaProdukt } from "@/config/tracking";
import NamenAnhoeren from "@/components/NamenAnhoeren";
import { euro, steuerHinweis, streichpreisCent } from "@/config/preise";
import { Symbol } from "@/components/Symbol";

type FotoState = Partial<Record<FotoFeld, { datei: Blob; vorschau: string }>>;

const leer: Partial<Angaben> = {
  vorname: "",
  aussprache: "",
  besteller: "",
  lieblingsbeschaeftigung: "",
  lob: "",
  bemerkung: "",
  herzenswunsch: "",
  nachricht: "",
  empfehlung: "",
  familienfoto: "",
  email: "",
  einwilligungFoto: false,
  einwilligungAndere: false,
  datenschutzGelesen: false,
  einwilligungWiderruf: false,
};

type Props = {
  /** Preis in Cent; null = Testmodus ohne Bezahlung */
  preisCent: number | null;
  /** Id der ersten Bestellung, falls über den Geschwister-Link bestellt wird */
  geschwisterVon: string | null;
};

export default function BestellFormular({ preisCent, geschwisterVon }: Props) {
  const router = useRouter();
  const [angaben, setAngaben] = useState<Partial<Angaben>>(leer);
  const [fotos, setFotos] = useState<FotoState>({});
  const [fehler, setFehler] = useState<Record<string, string>>({});
  const [ladeFoto, setLadeFoto] = useState<FotoFeld | null>(null);
  const [ziehFeld, setZiehFeld] = useState<FotoFeld | null>(null);
  const [sendet, setSendet] = useState(false);
  const [serverFehler, setServerFehler] = useState("");
  const formularStartRef = useRef<HTMLDivElement>(null);
  const einwilligungRef = useRef<HTMLLabelElement>(null);
  const optionaleFotosRef = useRef<HTMLDetailsElement>(null);

  // Meta-Pixel (nur mit Einwilligung): Produktseite angesehen. Es gehen nie Angaben oder Fotos an Meta.
  const metaPreis = preisCent !== null ? { value: preisCent / 100, currency: "EUR" } : {};
  useEffect(() => {
    metaEreignis("ViewContent", { ...metaProdukt, ...metaPreis }, { einmal: "ViewContent" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const personalisierungBegonnen = () => metaEreignis("StartPersonalization", {}, { einmal: "StartPersonalization" });

  // Nur allgemeine Ereignisse; keine Fotos, Namen, Formularwerte oder Einwilligungsdetails.
  useEffect(() => {
    const meldeEinmal = (name: string) => metaEreignis(name, {}, { einmal: name });
    const beiKlick = (e: MouseEvent) => {
      if (e.target instanceof Element && e.target.closest('a[href="#bestellen"]')) {
        meldeEinmal("DesignVideoClicked");
      }
    };
    const beiVideo = (e: Event) => {
      if (e.target instanceof HTMLVideoElement && !e.target.closest("form")) {
        meldeEinmal("PreviewVideoPlayed");
      }
    };
    document.addEventListener("click", beiKlick);
    document.addEventListener("playing", beiVideo, true);
    // Ein bereits automatisch abgespieltes Vorschauvideo zählt ebenfalls.
    if (Array.from(document.querySelectorAll("video")).some((v) => !v.closest("form") && !v.paused && !v.ended && v.readyState >= 2)) {
      meldeEinmal("PreviewVideoPlayed");
    }
    const start = formularStartRef.current;
    let observer: IntersectionObserver | undefined;
    if (start && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver((eintraege) => {
        if (eintraege.some((e) => e.isIntersecting && e.intersectionRatio >= 0.6)) {
          meldeEinmal("FormViewed");
          observer?.disconnect();
        }
      }, { threshold: 0.6 });
      observer.observe(start);
    }
    return () => {
      observer?.disconnect();
      document.removeEventListener("click", beiKlick);
      document.removeEventListener("playing", beiVideo, true);
    };
  }, []);

  // Ein Foto, das neben ein Feld fallen gelassen wird, soll nicht die Seite verlassen
  useEffect(() => {
    const abfangen = (e: DragEvent) => { if (e.dataTransfer?.types.includes("Files")) e.preventDefault(); };
    window.addEventListener("dragover", abfangen);
    window.addEventListener("drop", abfangen);
    return () => { window.removeEventListener("dragover", abfangen); window.removeEventListener("drop", abfangen); };
  }, []);

  // Drag and Drop: Foto vom Computer direkt auf ein Feld ziehen
  function ziehen(feld: FotoFeld) {
    return {
      onDragOver: (e: React.DragEvent) => { e.preventDefault(); e.dataTransfer.dropEffect = "copy"; if (ziehFeld !== feld) setZiehFeld(feld); },
      onDragLeave: (e: React.DragEvent) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setZiehFeld(null); },
      onDrop: (e: React.DragEvent) => {
        e.preventDefault();
        setZiehFeld(null);
        const datei = Array.from(e.dataTransfer.files).find((d) => d.type.startsWith("image/") || /\.(jpe?g|png|heic|heif|webp)$/i.test(d.name));
        if (datei) waehleFoto(feld, datei);
        else if (e.dataTransfer.files.length) setFehler((f) => ({ ...f, [`foto_${feld}`]: "Das ist kein Bild. Bitte zieh ein Foto (JPG oder PNG) hierher." }));
      },
    };
  }

  // Kommt jemand mit "Zurück" von der Bezahlseite, Knopf wieder freigeben
  useEffect(() => {
    const zurueck = (e: PageTransitionEvent) => { if (e.persisted) setSendet(false); };
    window.addEventListener("pageshow", zurueck);
    return () => window.removeEventListener("pageshow", zurueck);
  }, []);

  const fotoVorhanden = useMemo(
    () => Object.fromEntries(Object.entries(fotos).map(([k, v]) => [k, !!v])) as Partial<Record<FotoFeld, boolean>>,
    [fotos],
  );

  function setze<K extends keyof Angaben>(key: K, wert: Angaben[K]) {
    personalisierungBegonnen();
    setAngaben((a) => ({ ...a, [key]: wert }));
    setFehler((f) => {
      const { [key as string]: _, ...rest } = f;
      return rest;
    });
  }

  async function waehleFoto(feld: FotoFeld, datei: File | undefined) {
    if (!datei) return;
    personalisierungBegonnen();
    setLadeFoto(feld);
    try {
      const klein = await verkleinereFoto(datei);
      // Nur das Ereignis – keine Fotodaten
      if (feld === "kind") metaEreignis("PhotoUploaded", {}, { einmal: "PhotoUploaded" });
      setFotos((f) => {
        if (f[feld]) URL.revokeObjectURL(f[feld]!.vorschau);
        return { ...f, [feld]: { datei: klein, vorschau: URL.createObjectURL(klein) } };
      });
      setFehler(({ [`foto_${feld}`]: _, ...rest }) => rest);
    } catch {
      setFehler((f) => ({ ...f, [`foto_${feld}`]: "Dieses Bild konnte nicht gelesen werden. Bitte versuche ein anderes (JPG oder PNG)." }));
    } finally {
      setLadeFoto(null);
    }
  }

  function entferneFoto(feld: FotoFeld) {
    setFotos((f) => {
      if (f[feld]) URL.revokeObjectURL(f[feld]!.vorschau);
      const { [feld]: _, ...rest } = f;
      return rest;
    });
  }

  const [schritt, setSchritt] = useState(1);

  // Schritte 2–4 werden erst nach dem tatsächlichen Wechsel erfasst.
  useEffect(() => {
    const ereignisse: Record<number, string> = {
      2: "MessageStepViewed",
      3: "PhotoStepViewed",
      4: "ContactSectionViewed",
    };
    const ereignis = ereignisse[schritt];
    if (ereignis) metaEreignis(ereignis, {}, { einmal: ereignis });
    if (schritt !== 4 || typeof IntersectionObserver === "undefined") return;
    const label = einwilligungRef.current;
    if (!label) return;
    const observer = new IntersectionObserver((eintraege) => {
      if (eintraege.some((e) => e.isIntersecting && e.intersectionRatio >= 0.6)) {
        metaEreignis("ConsentSectionViewed", {}, { einmal: "ConsentSectionViewed" });
        observer.disconnect();
      }
    }, { threshold: 0.6 });
    observer.observe(label);
    return () => observer.disconnect();
  }, [schritt]);
  function wechseln(ziel: number) {
    setServerFehler("");
    setFehler({});
    setSchritt(ziel);
    requestAnimationFrame(() => document.getElementById("fortschritt")?.focus());
  }

  async function absenden(e: React.FormEvent) {
    e.preventDefault();
    if (sendet || ladeFoto !== null) return;
    setServerFehler("");
    const gefunden = pruefeAngaben(angaben, fotoVorhanden);
    if (schritt < 4) {
      const felder: string[] = schritt === 1 ? ["vorname", "aussprache", "alter", "besteller"]
        : schritt === 2 ? auswahlFelder.map(f => f.key)
        : schritt === 3 ? ["familienfoto", ...fotoFelder.map(f => "foto_" + f.feld)] : [];
      const aktuell = Object.fromEntries(Object.entries(gefunden).filter(([key]) => felder.includes(key)));
      if (!Object.keys(aktuell).length) wechseln(schritt + 1);
      else {
        metaEreignis("FormValidationFailed", { step: schritt }, { einmal: "FormValidationFailed_" + schritt });
        setFehler(aktuell);
        if (schritt === 3 && aktuell.familienfoto && optionaleFotosRef.current) {
          optionaleFotosRef.current.open = true;
        }
        requestAnimationFrame(() => document.querySelector(".feld-fehler")?.scrollIntoView({ block: "center" }));
      }
      return;
    }
    metaEreignis("OrderSubmitAttempt", {}, { einmal: "OrderSubmitAttempt" });
    setFehler(gefunden);
    if (Object.keys(gefunden).length > 0) {
      metaEreignis("FormValidationFailed", { step: schritt }, { einmal: "FormValidationFailed_" + schritt });
      // Zum ersten Fehler scrollen (wichtig auf dem Handy)
      requestAnimationFrame(() => {
        document.querySelector(".feld-fehler")?.closest(".feld")?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
      return;
    }

    metaEreignis("PersonalizationCompleted", {}, { einmal: "PersonalizationCompleted" });
    setSendet(true);
    try {
      const daten = new FormData();
      daten.append("angaben", JSON.stringify(angaben));
      if (geschwisterVon) daten.append("geschwisterVon", geschwisterVon);
      for (const [feld, foto] of Object.entries(fotos)) {
        if (foto) daten.append(`foto_${feld}`, foto.datei, `${feld}.jpg`);
      }
      const antwort = await fetch("/api/bestellung", { method: "POST", body: daten });
      const ergebnis = await antwort.json().catch(() => ({}));
      if (!antwort.ok) {
        metaEreignis("OrderRequestFailed", {}, { einmal: "OrderRequestFailed" });
        if (ergebnis.fehler) setFehler(ergebnis.fehler);
        setServerFehler(ergebnis.meldung ?? "Da ist leider etwas schiefgegangen. Bitte versuche es noch einmal.");
        setSendet(false);
        return;
      }
      // Mit Stripe: weiter zur Bezahlseite (die Seite bleibt bis dahin im Zustand "wird gesendet")
      if (ergebnis.zahlungsUrl) {
        // Gleiche event_id wie die Server-Meldung (Conversions API) → Meta zählt es nur einmal
        metaEreignis("InitiateCheckout", { ...metaProdukt, ...metaPreis, num_items: 1 }, { eventId: `checkout_${ergebnis.id}` });
        await kurzWarten();
        window.location.href = ergebnis.zahlungsUrl;
        return;
      }
      // Ohne Stripe: zur Statusseite des Videos, sonst (Testmodus) zur Danke-Seite
      router.push(ergebnis.statusSeite ?? `/danke?name=${encodeURIComponent(angaben.vorname ?? "")}`);
    } catch {
      metaEreignis("OrderRequestFailed", {}, { einmal: "OrderRequestFailed" });
      setServerFehler("Keine Verbindung. Bitte prüfe deine Internetverbindung und versuche es erneut.");
      setSendet(false);
    }
  }

  const F = ({ name }: { name: string }) =>
    fehler[name] ? <p className="feld-fehler" role="alert">{fehler[name]}</p> : null;

  const renderFoto = ({ feld, titel, hinweis, pflicht }: (typeof fotoFelder)[number]) => {
    const foto = fotos[feld];
    return (
      <div className="feld foto-feld" key={feld}>
        <span className="foto-titel">{titel} <span className="optional">({pflicht ? "Pflichtfoto" : "optional"})</span></span>
        {foto ? (
          <div className={`foto-vorschau${ziehFeld === feld ? " zieht" : ""}`} {...ziehen(feld)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={foto.vorschau} alt={titel} />
            <button type="button" className="knopf-klein" onClick={() => entferneFoto(feld)}>Entfernen</button>
          </div>
        ) : (
          <label className={`foto-upload${ziehFeld === feld ? " zieht" : ""}`} {...ziehen(feld)}>
            <input type="file" accept="image/*" onChange={(e) => waehleFoto(feld, e.target.files?.[0])} />
            <Symbol name={ladeFoto === feld ? "laden" : "kamera"} groesse={30} className="foto-symbol" />
            <span>{ladeFoto === feld ? "Wird geladen…" : ziehFeld === feld ? "Hier loslassen" : pflicht ? "Kinderfoto auswählen" : "Foto hinzufügen (freiwillig)"}</span>
            {ziehFeld !== feld && ladeFoto !== feld && <span className="zieh-hinweis">oder hierher ziehen</span>}
          </label>
        )}
        <p className="hinweis">{hinweis}</p>
        {feld === "familie" && foto && (
          <div className="feld">
            <label htmlFor="familienfoto">Wer ist auf dem Foto?</label>
            <select id="familienfoto" value={angaben.familienfoto} onChange={(e) => setze("familienfoto", e.target.value)}>
              <option value="" disabled>Bitte wählen</option>
              {familienfotoOptionen.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
            </select>
            <F name="familienfoto" />
          </div>
        )}
        <F name={`foto_${feld}`} />
      </div>
    );
  };

  return (
    <form onSubmit={absenden} noValidate className="formular">
      <div ref={formularStartRef} id="fortschritt" tabIndex={-1} aria-live="polite">
        Schritt {schritt} von 4 · {["Dein Kind", "Botschaft", "Fotos", "Bestellung"][schritt-1]}
        <progress value={schritt} max={4} aria-label="Fortschritt" />
      </div>
      {/* ---------- 1. Über das Kind ---------- */}
      <fieldset hidden={schritt !== 1} className="karte">
        <legend><span className="nummer">1</span> Über dein Kind</legend>

        <div className="feld">
          <label htmlFor="vorname">Vorname des Kindes</label>
          <div className="name-reihe">
            <input id="vorname" type="text" autoComplete="off" maxLength={30} placeholder="z. B. Emma"
              value={angaben.vorname} onChange={(e) => setze("vorname", e.target.value)} />
            {/* Spricht die Aussprache, falls ausgefüllt, sonst den Vornamen */}
            <NamenAnhoeren name={angaben.aussprache?.trim() || angaben.vorname || ""} />
          </div>
          <F name="vorname" />
        </div>

        <div className="feld">
          <label htmlFor="aussprache">Aussprache des Namens <span className="optional">(optional)</span></label>
          <input id="aussprache" type="text" autoComplete="off" maxLength={50} placeholder="z. B. Ma-ksi-mi-li-an"
            value={angaben.aussprache} onChange={(e) => setze("aussprache", e.target.value)} />
          <p className="hinweis">Klingt der Name beim Anhören falsch? Dann schreib ihn hier so, wie er gesprochen wird, und drück noch einmal auf „Anhören“.</p>
          <F name="aussprache" />
        </div>

        <div className="feld-reihe">
          <div className="feld">
            <label htmlFor="alter">Alter</label>
            <select id="alter" value={angaben.alter ?? ""} onChange={(e) => setze("alter", Number(e.target.value))}>
              <option value="" disabled>Bitte wählen</option>
              {alterOptionen.map((a) => <option key={a} value={a}>{a === 1 ? "1 Jahr" : `${a} Jahre`}</option>)}
            </select>
            <F name="alter" />
          </div>

          <div className="feld">
            <label htmlFor="besteller">Wer bestellt das Video?</label>
            <select id="besteller" value={angaben.besteller} onChange={(e) => setze("besteller", e.target.value)}>
              <option value="" disabled>Bitte wählen</option>
              {bestellerOptionen.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
            </select>
            <F name="besteller" />
          </div>
        </div>
      </fieldset>

      {/* ---------- 2. Was der Weihnachtsmann sagt ---------- */}
      <fieldset hidden={schritt !== 2} className="karte">
        <legend><span className="nummer">2</span> Was der Weihnachtsmann sagen soll</legend>
        {auswahlFelder.map((f) => (
          <div className="feld" key={f.key}>
            <label htmlFor={f.key}>{f.label}</label>
            <select id={f.key} value={String(angaben[f.key] ?? "")} onChange={(e) => setze(f.key, e.target.value as never)}>
              <option value="" disabled>Bitte wählen</option>
              {f.optionen.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
            </select>
            <F name={f.key} />
          </div>
        ))}
      </fieldset>

      {/* ---------- 3. Fotos ---------- */}
      <fieldset hidden={schritt !== 3} className="karte">
        <legend><span className="nummer">3</span> Fotos für das Video</legend>
        <p><strong>Du brauchst nur ein einziges Foto: ein Bild vom Kind.</strong></p>
        <p className="hinweis">Alle anderen Fotos sind freiwillig. Auch ohne sie erhältst du ein persönliches Weihnachtsvideo.</p>

        <div className="foto-raster">
          {fotoFelder.filter((f) => f.pflicht).map(renderFoto)}
        </div>

        <details ref={optionaleFotosRef} style={{ marginTop: "1rem" }}>
          <summary style={{ cursor: "pointer", fontWeight: 600, padding: "0.75rem 0" }}>
            Weitere Fotos hinzufügen (optional)
          </summary>
          <p className="hinweis">Du hast keine weiteren Bilder? Kein Problem! Du kannst diesen Bereich einfach überspringen.</p>
          <div className="foto-raster">
            {[...fotoFelder.filter((f) => !f.pflicht && f.feld === "besteller"),
              ...fotoFelder.filter((f) => !f.pflicht && f.feld !== "besteller")].map(renderFoto)}
          </div>
        </details>
        <p className="hinweis"><strong>Ein Kinderfoto reicht für die Bestellung aus.</strong></p>
      </fieldset>

      {/* ---------- 4. Kontakt & Einwilligung ---------- */}
      <fieldset hidden={schritt !== 4} className="karte">
        <legend><span className="nummer">4</span> Deine E-Mail und Einwilligung</legend>

        <div className="feld">
          <label htmlFor="email">Deine E-Mail-Adresse</label>
          <input id="email" type="email" inputMode="email" autoComplete="email" placeholder="name@beispiel.de"
            value={angaben.email} onChange={(e) => setze("email", e.target.value)} />
          <p className="hinweis">Hierhin schicken wir den Link zum fertigen Video.</p>
          <F name="email" />
        </div>

        {(fotos.besteller || fotos.familie) && (
          <div className="feld">
            <label className="haekchen">
              <input type="checkbox" checked={!!angaben.einwilligungAndere} onChange={(e) => setze("einwilligungAndere", e.target.checked)} />
              <span>Weitere abgebildete Personen bzw. ihre Sorgeberechtigten haben der Verwendung im Video zugestimmt.</span>
            </label>
            <F name="einwilligungAndere" />
          </div>
        )}

        <div className="feld">
          <label className="haekchen">
            <input type="checkbox" checked={!!angaben.datenschutzGelesen} onChange={(e) => setze("datenschutzGelesen", e.target.checked)} />
            <span>
              Ich habe die <Link href="/agb" target="_blank">AGB</Link>, die{" "}
              <Link href="/widerruf" target="_blank">Widerrufsbelehrung</Link> und die{" "}
              <Link href="/datenschutz" target="_blank">Datenschutzhinweise</Link> zur Kenntnis genommen.
            </span>
          </label>
          <F name="datenschutzGelesen" />
        </div>

        <div className="feld">
          <label className="haekchen">
            <input type="checkbox" checked={!!angaben.einwilligungWiderruf} onChange={(e) => setze("einwilligungWiderruf", e.target.checked)} />
            <span>
              Ich möchte, dass die Videoerstellung sofort beginnt. Mir ist bekannt, dass mein Widerrufsrecht
              mit vollständiger Erstellung erlischt.
            </span>
          </label>
          <F name="einwilligungWiderruf" />
        </div>

        <div className="feld">
          <label ref={einwilligungRef} className="haekchen">
            <input type="checkbox" checked={!!angaben.einwilligungFoto} onChange={(e) => setze("einwilligungFoto", e.target.checked)} />
            <span>
              Ich bin sorgeberechtigt oder habe die Zustimmung der Sorgeberechtigten. Ich willige ein,
              dass die Fotos und Angaben zum Kind nur zur Erstellung des Videos verwendet werden.
            </span>
          </label>
          <F name="einwilligungFoto" />
          <p className="hinweis">
            Fotos und Video werden nach 30 Tagen automatisch gelöscht. Die Einwilligung kann ich jederzeit widerrufen.
          </p>
        </div>
      </fieldset>

      {schritt > 1 && <button className="knopf-hell" type="button" disabled={sendet || ladeFoto !== null} onClick={() => wechseln(schritt-1)}>← Zurück</button>}
      {schritt < 4 ? <button className="knopf-haupt" type="submit" disabled={ladeFoto !== null}>
        {["Weiter zur Botschaft", "Weiter zu den Fotos", "Weiter zur Bestellung"][schritt-1]}
      </button> : <>
      {serverFehler && <p className="server-fehler" role="alert">{serverFehler}</p>}
      {Object.keys(fehler).length > 0 && !serverFehler && (
        <p className="server-fehler" role="alert">Bitte prüfe die rot markierten Felder.</p>
      )}

      {preisCent !== null && (
        <div className="preis-box">
          {geschwisterVon && <p className="preis-geschwister">Geschwisterpreis</p>}
          <p className="preis">
            {streichpreisCent && streichpreisCent > preisCent && (
              <s aria-label={`statt ${euro(streichpreisCent)}`}>{euro(streichpreisCent)}</s>
            )}{" "}
            <strong>{euro(preisCent)}</strong>
          </p>
          <p className="hinweis">Einmalig, kein Abo. {steuerHinweis}</p>
        </div>
      )}

      <button type="submit" className="knopf-haupt" disabled={sendet || ladeFoto !== null}>
        {sendet
          ? "Wird gesendet…"
          : preisCent !== null
            ? `Zahlungspflichtig bestellen – ${euro(preisCent)}`
            : "Video bestellen"}
      </button>
      {preisCent !== null && <p className="hinweis zentriert">Einmalzahlung über Stripe · Kein Abo · Film per E-Mail. Einen Rabattcode kannst du im nächsten Schritt einlösen.</p>}
    </>}
    </form>
  );
}
