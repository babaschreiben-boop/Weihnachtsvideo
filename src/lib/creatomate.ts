/**
 * Verbindung zu Creatomate: baut aus den Filmszenen, der Stimme und den Fotos
 * das fertige Video.
 *
 * Wir beschreiben das Video direkt per Code ("RenderScript"), deshalb brauchst du
 * in Creatomate keine Vorlage. Braucht CREATOMATE_API_KEY.
 *
 * Ablauf:
 *  1. Szenen auswählen (Szenen nur mit / nur ohne bestimmtes Foto)
 *  2. Zeitplan: Jede Szene läuft so lange wie ihr Clip. Spricht der Weihnachtsmann
 *     länger, wird die Szene verlängert (Schleife oder Standbild).
 *  3. Fotos und Schrift in die Szenen setzen, Originalton unter der Stimme leiser.
 */
import "server-only";
import type { Szene } from "@/lib/bestellung";
import { hoHoHo } from "@/config/toene";
import {
  type Einblendung,
  type FilmSzene,
  clipLautstaerke,
  clipVon,
  film,
  filmAdresse,
  standbildDatei,
  stimmeAbstand,
  stimmeNachlauf,
  stimmeVorlauf,
  uebergangDauer,
} from "@/config/film";
import { farben, musik, videoBreite, videoHoehe } from "@/config/video";

const API = "https://api.creatomate.com/v1";

export function creatomateEingerichtet() {
  return !!process.env.CREATOMATE_API_KEY;
}

export type RenderStatus = {
  id: string;
  status: string; // planned | waiting | transcribing | rendering | succeeded | failed
  url?: string;
  error_message?: string;
};

/** Alles, was Creatomate pro Satz braucht */
export type SzenenMedien = Szene & {
  audioUrl?: string; // gesprochener Text (fehlt, wenn ElevenLabs nicht eingerichtet ist)
  audioDauer?: number; // Länge der Sprachaufnahme in Sekunden
};

export type KindDaten = { vorname: string; alter?: number };

/* ---------- kleine Helfer ---------- */

const r2 = (x: number) => Math.round(x * 100) / 100;
const prozent = (x: number) => `${r2(x)}%`;

/** Geschätzte Sprechdauer, falls (noch) keine Stimme da ist */
function geschaetzteDauer(text: string) {
  const woerter = text.split(/\s+/).length;
  return Math.max(2, r2(woerter / 2.3 + 0.4));
}

const VOLL = "M 0 0 L 100 0 L 100 100 L 0 100 Z";
const ELLIPSE = "M 50 0 C 77.6 0 100 22.4 100 50 C 100 77.6 77.6 100 50 100 C 22.4 100 0 77.6 0 50 C 0 22.4 22.4 0 50 0 Z";

type El = Record<string, unknown>;

const einblenden = (dauer: number) => ({ time: "start", duration: dauer, easing: "quadratic-out", type: "fade" });
const ausblenden = (dauer: number) => ({ time: "end", duration: dauer, easing: "quadratic-in", type: "fade", reversed: true });

/** Element, das ab `ab` Sekunden (innerhalb der Szene) sanft erscheint und bis zum Szenenende bleibt */
function abZeit(el: El, ab: number, szenenDauer: number, blende = 1): El {
  return { ...el, time: r2(ab), duration: r2(Math.max(0.5, szenenDauer - ab)), animations: [einblenden(blende)] };
}

/** Foto als Polaroid (weißer Rahmen, Schatten, leicht schräg) */
function polaroid(foto: string, x: number, y: number, breite: number, hoehe: number, drehung: number): El {
  return {
    type: "composition", x: prozent(x), y: prozent(y), width: prozent(breite), height: prozent(hoehe), z_rotation: drehung,
    shadow_color: "rgba(0,0,0,0.55)", shadow_blur: "2 vmin", shadow_x: "0.5 vmin", shadow_y: "0.8 vmin",
    elements: [
      { type: "shape", track: 1, path: VOLL, fill_color: "#fbfaf5", x: "50%", y: "50%", width: "100%", height: "100%" },
      { type: "image", track: 2, source: foto, fit: "cover", x: "50%", y: "43%", width: "86%", height: "74%" },
    ],
  };
}

/** Foto in ovaler Form (für die Seite im goldenen Buch) */
function ovalFoto(foto: string, x: number, y: number, breite: number, hoehe: number): El {
  return {
    type: "composition", x: prozent(x), y: prozent(y), width: prozent(breite), height: prozent(hoehe),
    elements: [
      { type: "image", track: 1, source: foto, fit: "cover", x: "50%", y: "50%", width: "100%", height: "100%" },
      { type: "shape", track: 2, path: ELLIPSE, fill_color: "#ffffff", mask_mode: "alpha", x: "50%", y: "50%", width: "100%", height: "100%" },
    ],
  };
}

function schrift(text: string, x: number, y: number, breite: number, hoehe: number, schriftart: string, groesse: number, farbe: string, extra: El = {}): El {
  return {
    type: "text", text, x: prozent(x), y: prozent(y), width: prozent(breite), height: prozent(hoehe),
    x_alignment: "50%", y_alignment: "50%", font_family: schriftart, font_size: `${groesse} vmin`,
    font_size_maximum: `${groesse} vmin`, fill_color: farbe, ...extra,
  };
}

const alterText = (alter?: number) => (alter ? (alter === 1 ? "1 Jahr" : `${alter} Jahre`) : "");

/**
 * Die Einblendungen einer Szene. Die Positionen (in % des Bildes) wurden an den
 * fertigen Clips ausgemessen.
 *  ab       – Sekunde (in der Szene), ab der das Foto/die Schrift erscheint
 *  dauer    – Gesamtlänge der Szene
 */
function einblendungen(e: Einblendung, fotos: Partial<Record<string, string>>, kind: KindDaten, ab: number, dauer: number, standbildAb: number): El[] {
  const gold = farben.gold;
  switch (e.art) {
    case "titel":
      return [
        abZeit(schrift(kind.vorname, 50, 12.5, 80, 15, "Great Vibes", 12, gold, { shadow_color: "rgba(0,0,0,0.7)", shadow_blur: "2 vmin" }), 0.8, dauer, 1.5),
        abZeit(schrift("und der Weihnachtsstern", 50, 24, 80, 9, "Great Vibes", 7, gold, { shadow_color: "rgba(0,0,0,0.7)", shadow_blur: "2 vmin" }), 1.6, dauer, 1.5),
      ];
    case "buchseite": {
      const start = e.sofort ? 0.2 : ab;
      const tinte = "#4a2c17";
      const el: El[] = [
        abZeit(schrift(kind.vorname, 34, 38, 25, 16, "Great Vibes", 10, tinte), start, dauer, 1.2),
      ];
      if (kind.alter) el.push(abZeit(schrift(alterText(kind.alter), 34, 64, 22, 9, "Dancing Script", 5.5, tinte), start + 0.6, dauer, 1.2));
      if (fotos.kind) el.push(abZeit(ovalFoto(fotos.kind, 66.1, 60, 12.6, 29.5), start, dauer, 1.2));
      return el;
    }
    case "brief-foto":
      return fotos.besteller ? [abZeit(polaroid(fotos.besteller, 70, 48, 14, 31, 4), ab, dauer)] : [];
    case "rahmen-foto":
      return fotos.familie
        ? [abZeit({ type: "image", source: fotos.familie, fit: "cover", x: "50.6%", y: "41.2%", width: "22.4%", height: "50.6%" }, ab, dauer, 1.2)]
        : [];
    case "kugel-foto":
      return fotos.zuhause
        ? [abZeit({
            type: "image", source: fotos.zuhause, fit: "cover", x: "50%", y: "50%", width: "33%", height: "58.7%",
            border_radius: "30 vmin", opacity: "92%",
            shadow_color: "rgba(255,214,120,0.95)", shadow_blur: "7 vmin",
          }, ab, dauer, 1.5)]
        : [];
    case "werkbank-foto":
      return fotos.brief ? [abZeit(polaroid(fotos.brief, 50, 50, 24, 52, -3), ab, dauer)] : [];
    case "anhaenger":
      return [abZeit(schrift(`Für ${kind.vorname}`, 50.2, 62, 30, 15, "Dancing Script", 8.5, "#7a1616"), standbildAb + 0.4, dauer, 1.2)];
    case "abspann":
      return [
        abZeit(schrift(`Frohe Weihnachten,\n${kind.vorname}!`, 50, 47, 84, 34, "Great Vibes", 11, gold, { line_height: "105%", shadow_color: "rgba(0,0,0,0.6)", shadow_blur: "2.5 vmin" }), 0.8, dauer, 1.8),
        abZeit(schrift("Post vom Nordpol", 50, 69, 60, 6, "Playfair Display", 3.2, "rgba(255,255,255,0.85)"), 2.2, dauer, 1.5),
      ];
  }
}

/* ---------- Zeitplan ---------- */

type Ton = { url?: string; start: number; dauer: number; lautstaerke: string };

type Geplant = {
  szene: FilmSzene;
  start: number;
  dauer: number; // tatsächliche Länge auf der Zeitachse (inkl. Verlängerung)
  clipDauer: number;
  einblende: number; // Überblendung zu Beginn
  schwarzAus: number; // Ausblenden nach Schwarz am Ende (vor einem Aktwechsel)
  ersterSatz?: number; // Start des ersten Satzes (absolut)
};

/** Baut die Videobeschreibung für Creatomate. fotoUrls: Feld -> (zeitlich begrenzte) Adresse des Fotos */
export function baueRenderScript(saetze: SzenenMedien[], fotoUrls: Partial<Record<string, string>>, kind: KindDaten) {
  // 1. Szenen auswählen
  const szenen = film.filter((s) => (!s.nurMitFoto || fotoUrls[s.nurMitFoto]) && (!s.nurOhneFoto || !fotoUrls[s.nurOhneFoto]));
  const satzVon = new Map(saetze.map((s) => [s.id, s]));

  // 2. Zeitplan
  const toene: Ton[] = [];
  const geplant: Geplant[] = [];
  let frei = 0; // ab hier darf der nächste Satz beginnen
  let ende = 0; // Ende der vorigen Szene

  szenen.forEach((szene, i) => {
    const clip = clipVon(szene.nr);
    const art = i === 0 ? null : (szene.uebergang ?? "blende");
    const naechste = szenen[i + 1];
    const naechsteArt = naechste ? (naechste.uebergang ?? "blende") : null;

    // Start: bei Überblendung überlappt die Szene mit der vorigen
    let start: number, einblende: number;
    if (art === null) { start = 0; einblende = 1.2; }
    else if (art === "schwarz") { start = ende + 0.15; einblende = uebergangDauer.schwarz; }
    else { start = ende - uebergangDauer[art]; einblende = uebergangDauer[art]; }
    const ausgang = naechsteArt === "schwarz" ? 0 : naechsteArt ? uebergangDauer[naechsteArt] : 0;
    const schwarzAus = naechsteArt === "schwarz" ? uebergangDauer.schwarz : !naechste ? 2 : 0;

    // Sätze dieser Szene einplanen
    let ersterSatz: number | undefined;
    let letzterStart = -1;
    let letztesEnde = -1;
    for (const id of szene.saetze ?? []) {
      const satz = satzVon.get(id);
      if (!satz) continue;
      const mitHo = !!hoHoHo.url && ((hoHoHo.amAnfang && id === "begruessung"));
      let t = Math.max(start + Math.max(stimmeVorlauf, einblende * 0.5), frei);
      if (mitHo) {
        toene.push({ url: hoHoHo.url, start: t, dauer: hoHoHo.dauer, lautstaerke: hoHoHo.lautstaerke });
        t += hoHoHo.dauer + 0.2;
      }
      const dauer = satz.audioUrl && satz.audioDauer ? satz.audioDauer : geschaetzteDauer(satz.text);
      toene.push({ url: satz.audioUrl, start: t, dauer, lautstaerke: "100%" });
      ersterSatz ??= t;
      letzterStart = t;
      letztesEnde = t + dauer;
      frei = letztesEnde + stimmeAbstand;
      if (hoHoHo.url && hoHoHo.amEnde && id === "abschied") {
        toene.push({ url: hoHoHo.url, start: letztesEnde + 0.3, dauer: hoHoHo.dauer, lautstaerke: hoHoHo.lautstaerke });
        frei = letztesEnde + 0.3 + hoHoHo.dauer + stimmeAbstand;
      }
    }

    // Länge: mindestens der Clip; "halten"-Szenen bis der Satz zu Ende ist
    let dauer = clip.dauer + (szene.extraSekunden ?? 0);
    if (szene.halten && letztesEnde > 0) dauer = Math.max(dauer, letztesEnde + stimmeNachlauf + ausgang + schwarzAus - start);
    // Ein Satz soll nie erst nach dem Ende seiner Szene beginnen
    if (letzterStart > 0) dauer = Math.max(dauer, letzterStart + 1.5 + ausgang - start);
    dauer = r2(dauer);

    geplant.push({ szene, start: r2(start), dauer, clipDauer: clip.dauer, einblende, schwarzAus, ersterSatz });
    ende = start + dauer;
  });

  // Zeiten, in denen gesprochen wird (für den leiseren Originalton)
  const sprechZeiten = toene.map((t) => [t.start, t.start + t.dauer] as const);

  // Gesamtlänge: Bild oder Stimme, was länger ist
  const gesamt = r2(Math.max(ende, ...toene.map((t) => t.start + t.dauer + 1)));

  // 3. Szenen als "Kompositionen" (jede Szene mit ihrem Clip, Verlängerung und Einblendungen)
  const kompositionen: El[] = geplant.map((g, i) => {
    const { szene, start, dauer, clipDauer } = g;
    const clip = clipVon(szene.nr);
    const quelle = filmAdresse(clip.datei, clip.quelle);
    const verlaengerung = r2(dauer - clipDauer);
    const elemente: El[] = [];

    // Bild (ohne Ton) …
    const bildDauer = r2(Math.min(dauer, clipDauer));
    elemente.push({ type: "video", track: 1, source: quelle, fit: "cover", time: 0, duration: bildDauer, volume: "0%" });
    // … und Originalton in Stücken: normal, und leiser, solange der Weihnachtsmann spricht
    const stuecke = tonStuecke(sprechZeiten, start, bildDauer);
    const ueber = 0.4;
    stuecke.forEach((st, n) => {
      const von = n === 0 ? 0 : Math.max(0, st.von - ueber / 2);
      const bis = n === stuecke.length - 1 ? bildDauer : Math.min(bildDauer, st.bis + ueber / 2);
      if (bis - von < 0.1) return;
      elemente.push({
        type: "audio", track: 20 + (n % 2), source: quelle, time: r2(von), duration: r2(bis - von),
        trim_start: r2(von), trim_duration: r2(bis - von), volume: st.wert,
        audio_fade_in: n === 0 ? g.einblende : ueber,
        audio_fade_out: n < stuecke.length - 1 ? ueber : verlaengerung > 0 ? 1.2 : Math.max(0.3, g.schwarzAus),
      });
    });

    // Verlängerung
    let standbildAb = clipDauer;
    if (verlaengerung > 0.05) {
      if (szene.halten === "standbild") {
        standbildAb = r2(clipDauer - 0.08);
        elemente.push({
          type: "image", track: 2, source: filmAdresse(standbildDatei(szene.nr)), fit: "cover",
          time: standbildAb, duration: r2(dauer - standbildAb),
        });
      } else {
        // Schleife: die letzten Sekunden des Clips weich überblendet wiederholen (ohne Ton)
        const stueck = Math.min(3, clipDauer / 2);
        const blende = 0.8;
        let t = clipDauer - blende;
        let spur = 2;
        while (t < dauer - 0.05) {
          const laenge = r2(Math.min(stueck, dauer - t));
          elemente.push({
            type: "video", track: spur++, source: quelle, fit: "cover", time: r2(t), duration: laenge,
            trim_start: r2(clipDauer - stueck), trim_duration: laenge, volume: "0%",
            animations: [einblenden(blende)],
          });
          t += stueck - blende;
        }
      }
    }

    // Fotos und Schrift
    if (szene.einblendung) {
      const ab = g.ersterSatz !== undefined ? Math.max(0.3, g.ersterSatz - start - 0.2) : 0.5;
      elemente.push(...einblendungen(szene.einblendung, fotoUrls, kind, ab, dauer, standbildAb).map((el, n) => ({ ...el, track: 30 + n })));
    }

    const animationen: El[] = [einblenden(g.einblende)];
    if (g.schwarzAus) animationen.push(ausblenden(g.schwarzAus));
    return { type: "composition", track: i + 2, time: start, duration: dauer, animations: animationen, elements: elemente };
  });

  const elemente: El[] = [
    // schwarzer Hintergrund
    { type: "shape", track: 1, time: 0, duration: gesamt, path: VOLL, fill_color: "#000000", x: "50%", y: "50%", width: "100%", height: "100%" },
    ...kompositionen,
  ];

  // Stimme des Weihnachtsmanns (und ggf. "Ho, ho, ho")
  const stimmSpur = kompositionen.length + 3;
  toene.forEach((t, n) => {
    if (t.url) elemente.push({ type: "audio", track: stimmSpur + (n % 2), source: t.url, time: r2(t.start), duration: r2(t.dauer), volume: t.lautstaerke });
  });

  // Zusätzliche Musik (normalerweise aus: der Film nutzt den Originalton der Clips)
  if (musik.url) {
    elemente.push({ type: "audio", track: stimmSpur + 2, source: musik.url, time: 0, duration: gesamt, loop: true, volume: musik.lautstaerke, audio_fade_out: musik.ausblendenSekunden });
  }

  return {
    output_format: "mp4",
    width: videoBreite,
    height: videoHoehe,
    frame_rate: 25,
    duration: gesamt,
    elements: elemente,
  };
}

/**
 * Teilt den Originalton einer Szene in Stücke: normal laut, und leiser, solange gesprochen wird.
 * start/dauer: Lage der Szene auf der Zeitachse. Ergebnis in Sekunden innerhalb der Szene.
 */
function tonStuecke(sprechZeiten: (readonly [number, number])[], start: number, dauer: number) {
  const ende = start + dauer;
  // überlappende oder nahe Sprechzeiten zusammenfassen
  const bereiche: [number, number][] = [];
  for (const [a, b] of [...sprechZeiten].sort((x, y) => x[0] - y[0])) {
    if (b < start || a > ende) continue;
    const letzter = bereiche[bereiche.length - 1];
    if (letzter && a - letzter[1] < 1.5) letzter[1] = Math.max(letzter[1], b);
    else bereiche.push([a, b]);
  }
  const stuecke: { von: number; bis: number; wert: string }[] = [];
  let t = 0;
  for (const [a, b] of bereiche) {
    const von = Math.max(0, a - start - 0.2);
    const bis = Math.min(dauer, b - start + 0.2);
    if (von - t > 0.3) stuecke.push({ von: t, bis: von, wert: clipLautstaerke.normal });
    else if (stuecke.length) stuecke[stuecke.length - 1].bis = von;
    stuecke.push({ von: stuecke.length ? von : 0, bis, wert: clipLautstaerke.unterStimme });
    t = bis;
  }
  if (dauer - t > 0.3 || !stuecke.length) stuecke.push({ von: t, bis: dauer, wert: clipLautstaerke.normal });
  else stuecke[stuecke.length - 1].bis = dauer;
  return stuecke.map((s) => ({ ...s, von: r2(s.von), bis: r2(s.bis) }));
}

/* ---------- Verbindung zu Creatomate ---------- */

async function anfrage(pfad: string, init?: RequestInit) {
  const antwort = await fetch(`${API}${pfad}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${process.env.CREATOMATE_API_KEY}`,
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });
  const text = await antwort.text();
  if (!antwort.ok) {
    const hinweis =
      antwort.status === 401 ? "Der API-Schlüssel ist ungültig. Prüfe CREATOMATE_API_KEY." :
      antwort.status === 402 ? "Kein Guthaben mehr bei Creatomate." :
      antwort.status === 400 ? "Creatomate kann die Videobeschreibung nicht verarbeiten (siehe Originalmeldung)." :
      "Unbekannter Fehler.";
    throw new Error(`Creatomate-Fehler ${antwort.status}: ${hinweis}\n   Originalmeldung: ${text.slice(0, 500)}`);
  }
  return JSON.parse(text);
}

/** Startet die Videoerstellung. Gibt die Render-ID zurück. */
export async function starteRender(source: object, bestellungId: string, webhookUrl?: string): Promise<RenderStatus> {
  const ergebnis = await anfrage("/renders", {
    method: "POST",
    body: JSON.stringify({ source, metadata: bestellungId, ...(webhookUrl ? { webhook_url: webhookUrl } : {}) }),
  });
  // Creatomate antwortet mit einer Liste von Renders (eins pro Ausgabe)
  const render = Array.isArray(ergebnis) ? ergebnis[0] : ergebnis;
  if (!render?.id) throw new Error(`Creatomate hat keine Render-ID geliefert: ${JSON.stringify(ergebnis).slice(0, 300)}`);
  return render;
}

/** Fragt bei Creatomate nach, wie weit das Video ist. */
export async function holeRender(renderId: string): Promise<RenderStatus> {
  return anfrage(`/renders/${encodeURIComponent(renderId)}`);
}
