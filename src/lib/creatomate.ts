/**
 * Verbindung zu Creatomate: baut aus dem Skript ein Video.
 *
 * Wir beschreiben das Video direkt per Code ("RenderScript"), deshalb musst du
 * in Creatomate (noch) keine Vorlage anlegen. Braucht CREATOMATE_API_KEY.
 */
import "server-only";
import type { Szene } from "@/lib/bestellung";
import { hoHoHo } from "@/config/toene";
import { farben, musik, pauseNachSzene, pauseVorSzene, schriftart, untertitelAnzeigen, videoBreite, videoHoehe, weihnachtsmannClips } from "@/config/video";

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

/** Geschätzte Dauer, falls (noch) keine Stimme da ist */
function geschaetzteDauer(text: string) {
  const woerter = text.split(/\s+/).length;
  return Math.max(3, Math.round((woerter / 2.3 + 0.8) * 10) / 10);
}

/** Rechteck als Fläche (Creatomate "shape") */
function rechteck(track: number, x: string, y: string, breite: string, hoehe: string, farbe: string, extra: Record<string, unknown> = {}) {
  return {
    type: "shape", track, x, y, width: breite, height: hoehe,
    path: "M 0 0 L 100 0 L 100 100 L 0 100 L 0 0 Z", fill_color: farbe, ...extra,
  };
}

const einblenden = (dauer = 0.8) => [{ time: "start", duration: dauer, easing: "quadratic-out", type: "fade" }];

/**
 * PLATZHALTER für das goldene Buch: ein gezeichnetes, aufgeschlagenes Buch.
 * Links der Name des Kindes, rechts das Foto. Wird später durch eine echte
 * Aufnahme ersetzt (Weihnachtsmann hält ein Buch, Foto wird auf die Seite gesetzt).
 */
function goldenesBuch(fotoUrl: string, vorname: string): Record<string, unknown>[] {
  const anim = { animations: einblenden(1) };
  return [
    // Einband (dunkelrot mit Goldrand)
    rechteck(10, "50%", "50%", "74%", "82%", "#6e1218", { stroke_color: farben.gold, stroke_width: "0.8 vmin", ...anim }),
    // linke und rechte Seite (cremefarben)
    rechteck(11, "31.5%", "50%", "35%", "74%", "#fbf3dc", anim),
    rechteck(11, "68.5%", "50%", "35%", "74%", "#fbf3dc", anim),
    // Buchrücken in der Mitte
    rechteck(12, "50%", "50%", "0.6%", "74%", "#c9b07a", anim),
    // Text auf der linken Seite
    {
      type: "text", track: 13, text: "Das goldene Buch", x: "31.5%", y: "26%", width: "30%", height: "10%",
      x_alignment: "50%", y_alignment: "50%", font_family: schriftart, font_weight: "700",
      font_size: "4.2 vmin", fill_color: "#a8841f", ...anim,
    },
    {
      type: "text", track: 13, text: vorname, x: "31.5%", y: "50%", width: "30%", height: "20%",
      x_alignment: "50%", y_alignment: "50%", font_family: schriftart, font_weight: "700",
      font_size: "9 vmin", fill_color: "#6e1218", ...anim,
    },
    {
      type: "text", track: 13, text: "steht auf der Liste der lieben Kinder", x: "31.5%", y: "72%", width: "28%", height: "14%",
      x_alignment: "50%", y_alignment: "50%", font_family: schriftart, font_style: "italic",
      font_size: "3 vmin", fill_color: "#5c4a3a", ...anim,
    },
    // Foto auf der rechten Seite
    {
      type: "image", track: 14, source: fotoUrl, fit: "cover",
      x: "68.5%", y: "50%", width: "28%", height: "62%",
      stroke_color: farben.gold, stroke_width: "0.7 vmin", ...anim,
    },
  ];
}

/** Gerahmtes Foto (für Brief, Familie, Zuhause …) */
function gerahmtesFoto(fotoUrl: string): Record<string, unknown>[] {
  return [{
    type: "image", track: 14, source: fotoUrl, fit: "cover",
    x: "50%", y: "47%", width: "44%", height: "66%",
    border_radius: "2 vmin", stroke_color: farben.gold, stroke_width: "1 vmin",
    animations: einblenden(),
  }];
}

/** Alles, was Creatomate pro Szene braucht */
export type SzenenMedien = Szene & {
  audioUrl?: string; // gesprochener Text (fehlt, wenn ElevenLabs nicht eingerichtet ist)
  audioDauer?: number; // Länge der Sprachaufnahme in Sekunden
};

/** Baut die Videobeschreibung für Creatomate. fotoUrls: Feld -> (zeitlich begrenzte) Adresse des Fotos */
export function baueRenderScript(szenen: SzenenMedien[], fotoUrls: Partial<Record<string, string>>, vorname: string) {
  let gesamt = 0;

  const kompositionen = szenen.map((szene, index) => {
    const fotoUrl = szene.foto ? fotoUrls[szene.foto] : undefined;
    const clip = weihnachtsmannClips[szene.id] ?? weihnachtsmannClips.standard;

    // Echtes "Ho, ho, ho" vor der ersten bzw. nach der letzten Szene
    const hoVorher = hoHoHo.url && hoHoHo.amAnfang && index === 0 ? hoHoHo.dauer + 0.2 : 0;
    const hoNachher = hoHoHo.url && hoHoHo.amEnde && index === szenen.length - 1 ? hoHoHo.dauer + 0.4 : 0;

    const sprechDauer = szene.audioUrl && szene.audioDauer ? szene.audioDauer : geschaetzteDauer(szene.text) - pauseVorSzene - pauseNachSzene;
    const stimmeStart = pauseVorSzene + hoVorher;
    const dauer = Math.round((stimmeStart + sprechDauer + pauseNachSzene + hoNachher) * 100) / 100;
    gesamt += dauer;
    const elemente: Record<string, unknown>[] = [];

    // Hintergrund: Weihnachtsmann-Clip oder Platzhalter
    if (clip) {
      elemente.push({ type: "video", track: 1, source: clip, fit: "cover", loop: true, volume: "0%" });
    } else {
      elemente.push(rechteck(1, "50%", "50%", "100%", "100%", farben.hintergrund));
      elemente.push({
        type: "text", track: 2, text: `PLATZHALTER · Weihnachtsmann · Szene „${szene.id}“`,
        x: "50%", y: "6%", width: "90%", height: "8%",
        x_alignment: "50%", y_alignment: "50%",
        font_family: schriftart, font_size: "3 vmin", fill_color: farben.gold,
      });
    }

    // Foto: Kinderfoto im goldenen Buch, alle anderen gerahmt
    if (fotoUrl) {
      elemente.push(...(szene.foto === "kind" ? goldenesBuch(fotoUrl, vorname) : gerahmtesFoto(fotoUrl)));
    }

    // Untertitel (in src/config/video.ts ein-/ausschaltbar)
    if (untertitelAnzeigen) {
      elemente.push({
        type: "text", track: 20, text: szene.text,
        x: "50%", y: "88%", width: "88%", height: "18%",
        x_alignment: "50%", y_alignment: "50%",
        font_family: schriftart, font_size: "3.4 vmin", fill_color: farben.text,
        background_color: "rgba(0,0,0,0.55)", background_x_padding: "4%", background_y_padding: "8%",
        background_border_radius: "8%",
      });
    }

    // Stimme des Weihnachtsmanns
    if (szene.audioUrl) {
      elemente.push({ type: "audio", track: 21, source: szene.audioUrl, time: stimmeStart, duration: szene.audioDauer, volume: "100%" });
    }
    if (hoVorher) {
      elemente.push({ type: "audio", track: 22, source: hoHoHo.url, time: pauseVorSzene, duration: hoHoHo.dauer, volume: hoHoHo.lautstaerke });
    }
    if (hoNachher) {
      elemente.push({ type: "audio", track: 22, source: hoHoHo.url, time: stimmeStart + sprechDauer + 0.3, duration: hoHoHo.dauer, volume: hoHoHo.lautstaerke });
    }

    return { type: "composition", track: 1, duration: dauer, elements: elemente };
  });

  gesamt = Math.round(gesamt * 100) / 100;
  const elemente: Record<string, unknown>[] = [...kompositionen];

  // Hintergrundmusik über das ganze Video
  if (musik.url) {
    elemente.push({
      type: "audio", track: 2, source: musik.url, time: 0, duration: gesamt,
      loop: true, volume: musik.lautstaerke, audio_fade_out: musik.ausblendenSekunden,
    });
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
