/**
 * Verbindung zu Creatomate: baut aus dem Skript ein Video.
 *
 * Wir beschreiben das Video direkt per Code ("RenderScript"), deshalb musst du
 * in Creatomate (noch) keine Vorlage anlegen. Braucht CREATOMATE_API_KEY.
 */
import "server-only";
import type { Szene } from "@/lib/bestellung";
import { farben, schriftart, untertitelAnzeigen, videoBreite, videoHoehe, weihnachtsmannClips } from "@/config/video";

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

/**
 * Dauer einer Szene in Sekunden.
 * Schritt 2: geschätzt aus der Textlänge (es gibt noch keine Stimme).
 * Schritt 3: wird durch die echte Länge der gesprochenen Audiodatei ersetzt.
 */
function szenenDauer(text: string) {
  const woerter = text.split(/\s+/).length;
  return Math.max(3, Math.round((woerter / 2.3 + 0.8) * 10) / 10);
}

/** Baut die Videobeschreibung für Creatomate. fotoUrls: Feld -> (zeitlich begrenzte) Adresse des Fotos */
export function baueRenderScript(szenen: Szene[], fotoUrls: Partial<Record<string, string>>) {
  const kompositionen = szenen.map((szene) => {
    const fotoUrl = szene.foto ? fotoUrls[szene.foto] : undefined;
    const clip = weihnachtsmannClips[szene.id] ?? weihnachtsmannClips.standard;
    const elemente: Record<string, unknown>[] = [];

    // Ebene 1: Weihnachtsmann-Clip oder Platzhalter
    if (clip) {
      elemente.push({ type: "video", track: 1, source: clip, fit: "cover", loop: true, volume: "0%" });
    } else {
      elemente.push({
        type: "shape", track: 1, x: "50%", y: "50%", width: "100%", height: "100%",
        path: "M 0 0 L 100 0 L 100 100 L 0 100 L 0 0 Z", fill_color: farben.hintergrund,
      });
      elemente.push({
        type: "text", track: 2, text: `PLATZHALTER · Szene „${szene.id}“`,
        x: "50%", y: "12%", width: "90%", height: "10%",
        x_alignment: "50%", y_alignment: "50%",
        font_family: schriftart, font_size: "4 vmin", fill_color: farben.gold,
      });
    }

    // Ebene 3: Foto (falls diese Szene eins zeigt)
    if (fotoUrl) {
      elemente.push({
        type: "image", track: 3, source: fotoUrl, fit: "cover",
        x: "50%", y: "45%", width: "42%", height: "58%",
        border_radius: "2 vmin", stroke_color: farben.gold, stroke_width: "1 vmin",
        animations: [{ time: "start", duration: 0.8, easing: "quadratic-out", type: "fade" }],
      });
    }

    // Ebene 4: Untertitel
    if (untertitelAnzeigen) {
      elemente.push({
        type: "text", track: 4, text: szene.text,
        x: "50%", y: "86%", width: "88%", height: "22%",
        x_alignment: "50%", y_alignment: "50%",
        font_family: schriftart, font_size: "3.6 vmin", fill_color: farben.text,
        background_color: "rgba(0,0,0,0.55)", background_x_padding: "4%", background_y_padding: "8%",
        background_border_radius: "8%",
      });
    }

    return {
      type: "composition",
      track: 1,
      duration: szenenDauer(szene.text),
      elements: elemente,
    };
  });

  return {
    output_format: "mp4",
    width: videoBreite,
    height: videoHoehe,
    frame_rate: 25,
    elements: kompositionen,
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
