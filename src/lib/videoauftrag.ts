/**
 * Der eigentliche Ablauf einer Bestellung:
 *  1. Fotos in Supabase speichern
 *  2. Bestellung in der Datenbank anlegen
 *  3. Video bei Creatomate in Auftrag geben
 *  4. Ergebnis (fertig / Fehler) speichern
 */
import "server-only";
import type { FotoFeld, Szene } from "@/lib/bestellung";
import { baueRenderScript, holeRender, starteRender, type RenderStatus } from "@/lib/creatomate";
import { FOTO_BUCKET, supabase, type BestellungZeile } from "@/lib/supabase";

type NeueBestellung = {
  id: string;
  vorname: string;
  email: string;
  angaben: object;
  skript: Szene[];
  fotos: Partial<Record<FotoFeld, Uint8Array>>;
};

/** Öffentliche Adresse der Website, z. B. https://weihnachtsmann-video.de (für den Webhook) */
function webhookAdresse() {
  const basis = process.env.SEITEN_URL?.replace(/\/$/, "");
  const token = process.env.CREATOMATE_WEBHOOK_TOKEN;
  // Creatomate kann deinen Computer (localhost) nicht erreichen. Lokal fragt stattdessen die Statusseite nach.
  if (!basis?.startsWith("https://") || !token) return undefined;
  return `${basis}/api/creatomate-webhook?token=${encodeURIComponent(token)}`;
}

export async function erstelleVideoauftrag(b: NeueBestellung) {
  const db = supabase();

  // 1. Fotos hochladen
  const fotoUrls: Partial<Record<string, string>> = {};
  for (const [feld, bytes] of Object.entries(b.fotos)) {
    const pfad = `${b.id}/${feld}.jpg`;
    const { error } = await db.storage.from(FOTO_BUCKET).upload(pfad, bytes, { contentType: "image/jpeg", upsert: true });
    if (error) throw new Error(`Foto-Upload fehlgeschlagen (${feld}): ${error.message}`);
    // Zeitlich begrenzter Link (2 Stunden), damit Creatomate das Foto abholen kann
    const { data, error: linkFehler } = await db.storage.from(FOTO_BUCKET).createSignedUrl(pfad, 2 * 60 * 60);
    if (linkFehler || !data) throw new Error(`Foto-Link fehlgeschlagen (${feld}): ${linkFehler?.message}`);
    fotoUrls[feld] = data.signedUrl;
  }

  // 2. Bestellung speichern
  const { error: dbFehler } = await db.from("bestellungen").insert({
    id: b.id,
    status: "neu",
    vorname: b.vorname,
    email: b.email,
    angaben: b.angaben,
    skript: b.skript,
    fotos: Object.keys(b.fotos),
  });
  if (dbFehler) throw new Error(`Speichern in der Datenbank fehlgeschlagen: ${dbFehler.message}`);

  // 3. Video in Auftrag geben
  try {
    const render = await starteRender(baueRenderScript(b.skript, fotoUrls), b.id, webhookAdresse());
    await db.from("bestellungen").update({ status: "in_arbeit", render_id: render.id }).eq("id", b.id);
    console.log(`🎬 Video für ${b.vorname} wird erstellt (Creatomate-Render ${render.id})`);
  } catch (e) {
    await db.from("bestellungen").update({ status: "fehler", fehler: String(e) }).eq("id", b.id);
    throw e;
  }
}

/** Speichert das Ergebnis von Creatomate (aus Webhook oder Statusabfrage). */
export async function verarbeiteRenderStatus(bestellungId: string, render: RenderStatus) {
  const db = supabase();
  if (render.status === "succeeded" && render.url) {
    await db.from("bestellungen").update({ status: "fertig", video_url: render.url }).eq("id", bestellungId).neq("status", "fertig");
    console.log(`✅ Video fertig: ${render.url}`);
    // Schritt 4: Hier wird später die E-Mail an die Eltern verschickt.
  } else if (render.status === "failed") {
    await db.from("bestellungen").update({ status: "fehler", fehler: render.error_message ?? "Unbekannter Fehler" }).eq("id", bestellungId);
    console.error(`❌ Creatomate konnte das Video nicht erstellen: ${render.error_message}`);
  }
}

/** Liest eine Bestellung. Ist das Video noch in Arbeit, wird bei Creatomate nachgefragt. */
export async function holeBestellungMitStatus(id: string): Promise<BestellungZeile | null> {
  const db = supabase();
  const { data } = await db.from("bestellungen").select("*").eq("id", id).maybeSingle<BestellungZeile>();
  if (!data) return null;

  if (data.status === "in_arbeit" && data.render_id) {
    try {
      const render = await holeRender(data.render_id);
      if (render.status === "succeeded" || render.status === "failed") {
        await verarbeiteRenderStatus(id, render);
        return (await db.from("bestellungen").select("*").eq("id", id).maybeSingle<BestellungZeile>()).data;
      }
    } catch (e) {
      console.error("Statusabfrage bei Creatomate fehlgeschlagen:", e);
    }
  }
  return data;
}
