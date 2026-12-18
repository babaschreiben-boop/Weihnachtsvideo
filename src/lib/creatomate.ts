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
  tonDatei,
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
const STERN = "M 50 0 L 61.2 34.5 L 97.6 34.5 L 68.2 55.9 L 79.4 90.5 L 50 69.1 L 20.6 90.5 L 31.8 55.9 L 2.4 34.5 L 38.8 34.5 Z";

/**
 * Festlicher Bilderrahmen: Goldrahmen mit dunkelrotem Samt-Passepartout,
 * warmem Goldschimmer und einem kleinen goldenen Stern oben.
 * x/y/breite/hoehe in % des Bildes.
 */
function goldrahmen(foto: string, x: number, y: number, breite: number, hoehe: number, drehung: number): El {
  const w = (breite / 100) * videoBreite;
  const h = (hoehe / 100) * videoHoehe;
  // Ein Rand von d Pixeln rundum, als Prozent der Rahmenbreite/-höhe
  const innen = (d: number) => ({ x: "50%", y: "50%", width: prozent(((w - 2 * d) / w) * 100), height: prozent(((h - 2 * d) / h) * 100) });
  const e = Math.min(w, h) / 100; // 1 % der kürzeren Seite in Pixeln
  const stern = Math.max(22, e * 16);
  return {
    type: "composition", x: prozent(x), y: prozent(y), width: prozent(breite), height: prozent(hoehe), z_rotation: drehung,
    shadow_color: "rgba(255,190,80,0.45)", shadow_blur: "3 vmin",
    elements: [
      { type: "shape", track: 1, path: VOLL, fill_color: "#7a5a1c", ...innen(0) },
      { type: "shape", track: 2, path: VOLL, fill_color: "#d8b04a", ...innen(e * 1.2) },
      { type: "shape", track: 3, path: VOLL, fill_color: "#f3dc8e", ...innen(e * 3.2) },
      { type: "shape", track: 4, path: VOLL, fill_color: "#a87c26", ...innen(e * 4.2) },
      { type: "shape", track: 5, path: VOLL, fill_color: "#5c0b12", ...innen(e * 5.2) },
      { type: "shape", track: 6, path: VOLL, fill_color: "#e2c06a", ...innen(e * 10.2) },
      { type: "image", track: 7, source: foto, fit: "cover", ...innen(e * 10.8) },
      {
        type: "shape", track: 8, path: STERN, fill_color: "#f6d77a", stroke_color: "#8a6420", stroke_width: "0.25 vmin",
        x: "50%", y: prozent(((e * 2.6) / h) * 100), width: prozent((stern / w) * 100), height: prozent((stern / h) * 100),
        shadow_color: "rgba(255,210,120,0.8)", shadow_blur: "1.5 vmin",
      },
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

/** Foto in ovalem Goldrahmen (für die Seite im goldenen Buch). x/y/breite/hoehe = Außenmaß in % */
function goldOval(foto: string, x: number, y: number, breite: number, hoehe: number): El {
  const w = (breite / 100) * videoBreite;
  const h = (hoehe / 100) * videoHoehe;
  const innen = (d: number) => ({ x: "50%", y: "50%", width: prozent(((w - 2 * d) / w) * 100), height: prozent(((h - 2 * d) / h) * 100) });
  const e = Math.min(w, h) / 100;
  return {
    type: "composition", x: prozent(x), y: prozent(y), width: prozent(breite), height: prozent(hoehe),
    shadow_color: "rgba(60,30,0,0.45)", shadow_blur: "2 vmin",
    elements: [
      { type: "shape", track: 1, path: ELLIPSE, fill_color: "#7a5a1c", ...innen(0) },
      { type: "shape", track: 2, path: ELLIPSE, fill_color: "#d8b04a", ...innen(e * 1.5) },
      { type: "shape", track: 3, path: ELLIPSE, fill_color: "#f3dc8e", ...innen(e * 3.5) },
      { type: "shape", track: 4, path: ELLIPSE, fill_color: "#a87c26", ...innen(e * 4.8) },
      { type: "composition", track: 5, ...innen(e * 6), elements: ovalFoto(foto, 50, 50, 100, 100).elements },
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
      // Größer als der gemalte Rahmen im Buch: eigener goldener Ovalrahmen deckt ihn ab.
      // Von Anfang an da (blendet mit der Szene ein), sonst sieht man erst den gemalten Rahmen und dann einen Sprung.
      if (fotos.kind) el.push({ ...goldOval(fotos.kind, 66.1, 59.8, 19.6, 44.5), time: 0, duration: r2(dauer) });
      return el;
    }
    case "brief-foto":
      return fotos.besteller ? [abZeit(goldrahmen(fotos.besteller, 70, 48, 14, 31, 4), ab, dauer)] : [];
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
      return fotos.brief ? [abZeit(goldrahmen(fotos.brief, 50, 50, 24, 52, -3), ab, dauer)] : [];
    case "anhaenger":
      return [abZeit(schrift(`Für ${kind.vorname}`, 50.2, 62, 30, 15, "Dancing Script", 8.5, "#7a1616"), Math.min(standbildAb + 0.4, dauer - 2.5), dauer, 1.2)];
    case "abspann":
      return [
        abZeit(schrift(`Frohe Weihnachten,\n${kind.vorname}!`, 50, 47, 84, 34, "Great Vibes", 11, gold, { line_height: "105%", shadow_color: "rgba(0,0,0,0.6)", shadow_blur: "2.5 vmin" }), 0.8, dauer, 1.8),
        abZeit(schrift("Post vom Nordpol", 50, 69, 60, 6, "Playfair Display", 3.2, "rgba(255,255,255,0.85)"), 2.2, dauer, 1.5),
      ];
  }
}

/* ---------- Zeitplan ---------- */

type Ton = { url?: string; start: number; dauer: number; lautstaerke: string; sprichtVon?: number; sprichtBis?: number };

type Geplant = {
  szene: FilmSzene;
  start: number;
  dauer: number; // tatsächliche Länge auf der Zeitachse (inkl. Verlängerung)
  clipDauer: number;
  einblende: number; // Überblendung zu Beginn
  schwarzAus: number; // Ausblenden nach Schwarz am Ende (vor einem Aktwechsel / am Filmende)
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
  let stimmeEnde = 0; // Ende der zuletzt gesprochenen Stimme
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

    // Szenen, in denen man das Gesicht des Weihnachtsmanns sieht: erst zeigen,
    // wenn er (fast) fertig gesprochen hat. Dafür bleibt die vorige Szene etwas länger stehen.
    if (szene.sprechfreiAb !== undefined && i > 0) {
      const fehlt = stimmeEnde + 0.4 - szene.sprechfreiAb - start;
      if (fehlt > 0) {
        geplant[i - 1].dauer = r2(geplant[i - 1].dauer + fehlt);
        start += fehlt;
        ende += fehlt;
      }
    }
    const ausgang = naechsteArt === "schwarz" ? 0 : naechsteArt ? uebergangDauer[naechsteArt] : 0;
    const schwarzAus = naechsteArt === "schwarz" ? uebergangDauer.schwarz : !naechste ? 2 : 0;

    // Sätze dieser Szene einplanen
    let ersterSatz: number | undefined;
    let letzterStart = -1;
    let letztesEnde = -1;
    for (const id of szene.saetze ?? []) {
      const satz = satzVon.get(id);
      if (!satz) continue;
      let t = Math.max(start + Math.max(stimmeVorlauf, einblende * 0.5), frei);
      if (hoHoHo.url && hoHoHo.amAnfang && id === "begruessung") {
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
        letztesEnde += 0.3 + hoHoHo.dauer;
        frei = letztesEnde + stimmeAbstand;
      }
      stimmeEnde = Math.max(stimmeEnde, letztesEnde);
    }

    // Clip mit Lippenbewegung: sein eigener Ton ist die Stimme, genau zum Bild
    if (szene.festeStimme) {
      const { von, bis } = szene.festeStimme;
      toene.push({ url: filmAdresse(tonDatei(szene.nr), clip.tonQuelle), start, dauer: clip.dauer, lautstaerke: "100%", sprichtVon: start + von, sprichtBis: start + bis });
      letztesEnde = start + bis;
      frei = Math.max(frei, letztesEnde + stimmeAbstand);
      stimmeEnde = Math.max(stimmeEnde, letztesEnde);
    }

    // Länge: mindestens der Clip
    const clipLaenge = (szene.clipBis ?? clip.dauer) - (szene.clipAb ?? 0);
    let dauer = clipLaenge + (szene.extraSekunden ?? 0);
    // "halten"-Szenen bis der Satz zu Ende ist – aber höchstens so lange, wie der Clip in Zeitlupe
    // (halbe Geschwindigkeit) läuft. Spricht der Weihnachtsmann noch länger, erzählt er einfach
    // über die nächste Szene weiter, statt dass das Bild stehen bleibt.
    if (szene.halten && letztesEnde > 0) {
      const hoechstens = Math.max(dauer, clip.zeitlupe && !szene.keineZeitlupe ? clipLaenge * (szene.hoechstensDehnen ?? 2) : clipLaenge);
      dauer = Math.max(dauer, Math.min(hoechstens, letztesEnde + stimmeNachlauf + ausgang + schwarzAus - start));
    }
    // Ein Satz soll nie erst nach dem Ende seiner Szene beginnen
    if (letzterStart > 0 && !szene.saetzeDuerfenWeiterlaufen) dauer = Math.max(dauer, letzterStart + 1.5 + ausgang - start);

    geplant.push({ szene, start: r2(start), dauer: r2(dauer), clipDauer: clipLaenge, einblende, schwarzAus, ersterSatz });
    ende = start + dauer;
  });

  // Zeiten, in denen gesprochen wird (dann ist der Originalton leiser)
  const sprechZeiten = toene.map((t) => [t.sprichtVon ?? t.start, t.sprichtBis ?? t.start + t.dauer] as const);

  // Gesamtlänge: Bild oder Stimme, was länger ist
  const gesamt = r2(Math.max(ende, ...toene.map((t) => t.start + t.dauer + 1)));

  // 3. Bild: jede Szene als "Komposition" mit Clip, Verlängerung (Standbild) und Einblendungen
  const kompositionen: El[] = geplant.map((g, i) => {
    const { szene, start, dauer, clipDauer } = g;
    const clip = clipVon(szene.nr);
    // Ist die Szene länger als der Clip (weil der Weihnachtsmann noch spricht), läuft der Clip
    // in Zeitlupe (bis halbe Geschwindigkeit) – so steht das Bild nicht still. Erst wenn selbst
    // das nicht reicht, bleibt am Ende das letzte Bild stehen.
    // Zeitlupe nur mit Clips, die mit 48 Bildern pro Sekunde vorliegen (sonst ruckelt es)
    const zeitlupe = clip.zeitlupe && !szene.keineZeitlupe;
    const tempo = zeitlupe ? Math.max(50, Math.min(100, Math.floor((clipDauer / dauer) * 100))) : 100;
    const laufzeit = r2(clipDauer * (100 / tempo));
    const verlaengerung = r2(dauer - laufzeit);
    const video: El = { type: "video", track: 1, source: filmAdresse(clip.datei, clip.quelle), fit: "cover", time: 0, duration: r2(Math.min(dauer, laufzeit)), volume: "0%" };
    if (szene.clipAb) video.trim_start = szene.clipAb;
    if (tempo < 100) video.speed = tempo;
    const elemente: El[] = [video];

    // Verlängerung: das letzte Bild bleibt stehen. Ohne Einblendung wird dabei ganz langsam herangezoomt.
    let standbildAb = laufzeit;
    if (verlaengerung > 0.05) {
      standbildAb = r2(laufzeit - 0.08 * (100 / tempo));
      const laenge = r2(dauer - standbildAb);
      const zoom = szene.einblendung ? 0 : Math.min(8, laenge * 1.2);
      const standbild: El = {
        type: "image", track: 2, source: filmAdresse(standbildDatei(szene.nr)), fit: "cover",
        time: standbildAb, duration: laenge,
      };
      if (zoom > 0) {
        const verlauf = [{ time: 0, value: "100%" }, { time: laenge, value: `${r2(100 + zoom)}%` }];
        standbild.x_scale = verlauf;
        standbild.y_scale = verlauf;
      }
      elemente.push(standbild);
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

  // Lichtblitz bei Übergängen "licht" (über allen Szenen)
  const blitze: El[] = geplant
    .filter((g) => g.szene.uebergang === "licht")
    .map((g) => ({
      type: "shape", track: kompositionen.length + 2, path: VOLL, x: "50%", y: "50%", width: "100%", height: "100%",
      // Der Blitz ist voll deckend, während die beiden Clips ineinander überblenden: So sieht man den Wechsel nicht
      fill_color: "#fff1c9", time: r2(Math.max(0, g.start - g.einblende - 0.6)), duration: r2(g.einblende + 1.8),
      opacity: [{ time: 0, value: "0%" }, { time: 0.6, value: "100%" }, { time: r2(g.einblende + 0.75), value: "100%" }, { time: r2(g.einblende + 1.8), value: "0%" }],
    }));

  const elemente: El[] = [
    // schwarzer Hintergrund
    { type: "shape", track: 1, time: 0, duration: gesamt, path: VOLL, fill_color: "#000000", x: "50%", y: "50%", width: "100%", height: "100%" },
    ...kompositionen,
    ...blitze,
  ];

  // 4. Originalton der Szenen (Musik, Geräusche). Läuft über die Schnitte weich ineinander,
  //    wird bei Verlängerungen nahtlos fortgesetzt und ist leiser, solange gesprochen wird.
  const tonSpur = kompositionen.length + 3;
  let tonNr = 0;
  geplant.forEach((g, i) => {
    const clip = clipVon(g.szene.nr);
    // Der Ton kommt aus einer eigenen Tondatei (nicht aus dem Video). Würde er aus derselben
    // Videodatei gelesen, springt bei Creatomate das Bild mit, wenn der Ton an eine andere Stelle springt.
    const tonClip = g.szene.tonVon ? clipVon(g.szene.tonVon) : clip;
    const quelle = filmAdresse(tonDatei(g.szene.tonVon ?? g.szene.nr), tonClip.tonQuelle);
    const letzte = i === geplant.length - 1;
    // Sanfte Musikübergänge: Der Ton einer Szene beginnt etwas vor ihrem Bild und wird lange
    // eingeblendet, während der Ton der vorigen Szene lange ausklingt. So überlagern sich beide
    // Musiken ein paar Sekunden, statt dass die eine abbricht und die andere neu anfängt.
    const art = g.szene.uebergang ?? "blende";
    const vorlauf = i === 0 || art === "schwarz" ? 0 : art === "schnitt" ? 0.6 : 1.2;
    const tonStart = Math.max(0, g.start - vorlauf);
    const nachhall = letzte ? 0 : g.schwarzAus ? 1.2 : 0.8;
    let tonEnde = Math.min(gesamt, g.start + g.dauer + nachhall);
    // Kurzer Nachhall über das Clipende hinaus lohnt keinen zweiten Abschnitt
    // Wie viel Ton am Stück vorhanden ist (bei fremdem Ton: dessen Länge ab tonAb)
    const tonLaenge = g.szene.tonVon ? tonClip.dauer - (g.szene.tonAb ?? 0) : g.clipDauer;
    if (tonEnde - (tonStart + tonLaenge) < 1.5) tonEnde = Math.min(tonEnde, tonStart + tonLaenge);
    const einblendTon = i === 0 ? 1.2 : vorlauf ? 2.5 : 1.8;
    const ausblendTon = letzte ? 2 : g.schwarzAus ? 2.2 : 2.5;

    // Abschnitte: erst der Clip von vorn, bei Verlängerung weiter mit dem Ton ab Sekunde 0.5 (überblendet)
    const kreuz = 1.5;
    let a = tonStart;
    const clipAb = g.szene.tonVon ? (g.szene.tonAb ?? 0) : g.szene.clipAb ?? 0;
    let quelleAb = clipAb;
    let erster = true;
    while (a < tonEnde - 0.1) {
      const b = Math.min(tonEnde, a + tonLaenge - (quelleAb - clipAb));
      const weiter = b < tonEnde - 0.1;
      const stuecke = tonStuecke(sprechZeiten, a, b - a);
      stuecke.forEach((st, n) => {
        const ueber = 1.2; // sanft leiser/lauter werden, nie abrupt
        const von = n === 0 ? 0 : Math.max(0, st.von - ueber / 2);
        const bis = n === stuecke.length - 1 ? b - a : Math.min(b - a, st.bis + ueber / 2);
        if (bis - von < 0.1) return;
        const lang = bis - von;
        const rein = n === 0 ? (erster ? einblendTon : kreuz) : ueber;
        const raus = n < stuecke.length - 1 ? ueber : weiter ? kreuz : ausblendTon;
        // Blenden dürfen zusammen nicht länger sein als das Stück selbst
        const faktor = Math.min(1, lang / (rein + raus));
        elemente.push({
          type: "audio", track: tonSpur + (tonNr++ % 6), source: quelle, time: r2(a + von), duration: r2(bis - von),
          trim_start: r2(quelleAb + von), trim_duration: r2(bis - von), volume: st.wert,
          audio_fade_in: r2(rein * faktor),
          audio_fade_out: r2(raus * faktor),
        });
      });
      if (!weiter) break;
      a = b - kreuz;
      quelleAb = clipAb + 0.5;
      erster = false;
    }
  });

  // 5. Stimme des Weihnachtsmanns (und ggf. "Ho, ho, ho")
  const stimmSpur = tonSpur + 6;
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
    frame_rate: 24, // wie die Clips (24 Bilder pro Sekunde) – sonst ruckelt es
    duration: gesamt,
    elements: elemente,
  };
}

/**
 * Teilt den Originalton eines Abschnitts in Stücke: normal laut, und leiser, solange gesprochen wird.
 * start/dauer: Lage auf der Zeitachse. Ergebnis in Sekunden innerhalb des Abschnitts.
 */
function tonStuecke(sprechZeiten: (readonly [number, number])[], start: number, dauer: number) {
  const ende = start + dauer;
  // überlappende oder nahe Sprechzeiten zusammenfassen
  const bereiche: [number, number][] = [];
  for (const [a, b] of [...sprechZeiten].sort((x, y) => x[0] - y[0])) {
    if (b < start || a > ende) continue;
    const letzter = bereiche[bereiche.length - 1];
    if (letzter && a - letzter[1] < 3) letzter[1] = Math.max(letzter[1], b);
    else bereiche.push([a, b]);
  }
  const stuecke: { von: number; bis: number; wert: string }[] = [];
  let t = 0;
  for (const [a, b] of bereiche) {
    const von = Math.max(0, a - start - 0.9);
    const bis = Math.min(dauer, b - start + 0.5);
    if (von - t > 1.5) stuecke.push({ von: t, bis: von, wert: clipLautstaerke.normal });
    stuecke.push({ von: !stuecke.length ? 0 : von - t > 0.6 ? von : t, bis, wert: clipLautstaerke.unterStimme });
    t = bis;
  }
  if (dauer - t > 1.5 || !stuecke.length) stuecke.push({ von: stuecke.length ? t : 0, bis: dauer, wert: clipLautstaerke.normal });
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
