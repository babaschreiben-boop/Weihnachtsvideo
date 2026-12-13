/**
 * Der eigentliche Ablauf einer Bestellung:
 *  1. Fotos in Supabase speichern, Bestellung anlegen        (sofort)
 *  2. Stimme bei ElevenLabs erzeugen                          (im Hintergrund)
 *  3. Video bei Creatomate in Auftrag geben                   (im Hintergrund)
 *  4. Ergebnis (fertig / Fehler) speichern
 */
import "server-only";
import type { FotoFeld, Szene } from "@/lib/bestellung";
import { baueRenderScript, holeRender, starteRender, type RenderStatus, type SzenenMedien } from "@/lib/creatomate";
import { elevenlabsEingerichtet, sprich } from "@/lib/elevenlabs";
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

const AUDIO_BUCKET = "audio";
const LINK_GUELTIG_SEKUNDEN = 2 * 60 * 60; // 2 Stunden – genug Zeit für Creatomate

/**
 * Teil 1 (sofort, während die Eltern warten): Fotos speichern und Bestellung anlegen.
 */
export async function erstelleVideoauftrag(b: NeueBestellung) {
  const db = supabase();

  for (const [feld, bytes] of Object.entries(b.fotos)) {
    const { error } = await db.storage.from(FOTO_BUCKET).upload(`${b.id}/${feld}.jpg`, bytes, { contentType: "image/jpeg", upsert: true });
    if (error) throw new Error(`Foto-Upload fehlgeschlagen (${feld}): ${error.message}`);
  }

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
}

/** Führt Aufgaben mit höchstens `parallel` gleichzeitig aus (ElevenLabs erlaubt nur wenige gleichzeitig) */
async function nacheinander<T, R>(liste: T[], parallel: number, aufgabe: (x: T, i: number) => Promise<R>): Promise<R[]> {
  const ergebnisse: R[] = new Array(liste.length);
  let naechster = 0;
  await Promise.all(
    Array.from({ length: Math.min(parallel, liste.length) }, async () => {
      while (naechster < liste.length) {
        const i = naechster++;
        ergebnisse[i] = await aufgabe(liste[i], i);
      }
    }),
  );
  return ergebnisse;
}

async function signierterLink(bucket: string, pfad: string) {
  const { data, error } = await supabase().storage.from(bucket).createSignedUrl(pfad, LINK_GUELTIG_SEKUNDEN);
  if (error || !data) throw new Error(`Link für ${bucket}/${pfad} fehlgeschlagen: ${error?.message}`);
  return data.signedUrl;
}

/**
 * Teil 2 (im Hintergrund): Stimme erzeugen, Video bei Creatomate in Auftrag geben.
 */
export async function produziereVideo(id: string) {
  const db = supabase();
  try {
    const { data: b, error } = await db.from("bestellungen").select("*").eq("id", id).single<BestellungZeile>();
    if (error || !b) throw new Error(`Bestellung ${id} nicht gefunden: ${error?.message}`);

    // 1. Stimme für jede Szene erzeugen und speichern
    let szenen: SzenenMedien[] = b.skript as SzenenMedien[];
    if (elevenlabsEingerichtet()) {
      console.log(`🎙️  Weihnachtsmann spricht ${szenen.length} Szenen für ${b.vorname} ein…`);
      szenen = await nacheinander(szenen, 2, async (szene, i) => {
        const { audio, dauer } = await sprich(szene.sprechText ?? szene.text);
        const pfad = `${id}/${String(i + 1).padStart(2, "0")}-${szene.id}.mp3`;
        const { error: upFehler } = await db.storage.from(AUDIO_BUCKET).upload(pfad, audio, { contentType: "audio/mpeg", upsert: true });
        if (upFehler) throw new Error(`Audio-Upload fehlgeschlagen: ${upFehler.message}`);
        return { ...szene, audioUrl: await signierterLink(AUDIO_BUCKET, pfad), audioDauer: dauer };
      });
      const zeichen = b.skript.reduce((n, s) => n + (s.sprechText ?? s.text).length, 0);
      console.log(`🎙️  Fertig eingesprochen (${zeichen} Zeichen ElevenLabs-Guthaben verbraucht)`);
    } else {
      console.warn("ℹ️  ElevenLabs nicht eingerichtet – Video wird ohne Stimme erstellt.");
    }

    // 2. Zeitlich begrenzte Links zu den Fotos
    const fotoUrls: Partial<Record<string, string>> = {};
    for (const feld of b.fotos) fotoUrls[feld] = await signierterLink(FOTO_BUCKET, `${id}/${feld}.jpg`);

    // 3. Video in Auftrag geben
    const render = await starteRender(baueRenderScript(szenen, fotoUrls, b.vorname), id, webhookAdresse());
    await db.from("bestellungen").update({ status: "in_arbeit", render_id: render.id }).eq("id", id);
    console.log(`🎬 Video für ${b.vorname} wird erstellt (Creatomate-Render ${render.id})`);
  } catch (e) {
    const meldung = e instanceof Error ? e.message : String(e);
    console.error(`❌ Video konnte nicht erstellt werden: ${meldung}`);
    await db.from("bestellungen").update({ status: "fehler", fehler: meldung }).eq("id", id);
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
