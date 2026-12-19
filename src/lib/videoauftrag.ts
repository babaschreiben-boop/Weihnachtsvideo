/**
 * Der eigentliche Ablauf einer Bestellung:
 *  1. Fotos in Supabase speichern, Bestellung anlegen        (sofort)
 *  2. Stimme bei ElevenLabs erzeugen                          (im Hintergrund)
 *  3. Video bei Creatomate in Auftrag geben                   (im Hintergrund)
 *  4. Ergebnis (fertig / Fehler) speichern
 */
import "server-only";
import { after } from "next/server";
import { geschwisterTage, geschwisterpreisCent, preisCent } from "@/config/preise";
import { istBezahlt, stripeEingerichtet } from "@/lib/stripe";
import type { FotoFeld, Szene } from "@/lib/bestellung";
import { baueRenderScript, holeRender, starteRender, type RenderStatus, type SzenenMedien } from "@/lib/creatomate";
import { elevenlabsEingerichtet, sprich } from "@/lib/elevenlabs";
import { AUDIO_BUCKET, FOTO_BUCKET, VIDEO_BUCKET, supabase, type BestellungZeile } from "@/lib/supabase";
import { emailEingerichtet, sendeVideoEmail } from "@/lib/email";
import type Stripe from "stripe";
import { meldeKauf } from "@/lib/meta-capi";

type NeueBestellung = {
  id: string;
  vorname: string;
  email: string;
  angaben: object;
  skript: Szene[];
  fotos: Partial<Record<FotoFeld, Uint8Array>>;
  /** "wartet_auf_zahlung" mit Stripe, sonst "neu" (kostenloser Testmodus) */
  status: "neu" | "wartet_auf_zahlung";
  preisCent: number | null;
  geschwisterVon: string | null;
};

/** Öffentliche Adresse der Website, z. B. https://weihnachtsmann-video.de (für den Webhook) */
function webhookAdresse() {
  const basis = process.env.SEITEN_URL?.replace(/\/$/, "");
  const token = process.env.CREATOMATE_WEBHOOK_TOKEN;
  // Creatomate kann deinen Computer (localhost) nicht erreichen. Lokal fragt stattdessen die Statusseite nach.
  if (!basis?.startsWith("https://") || !token) return undefined;
  return `${basis}/api/creatomate-webhook?token=${encodeURIComponent(token)}`;
}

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
    status: b.status,
    preis_cent: b.preisCent,
    geschwister_von: b.geschwisterVon,
    vorname: b.vorname,
    email: b.email,
    angaben: b.angaben,
    skript: b.skript,
    fotos: Object.keys(b.fotos),
  });
  if (dbFehler) throw new Error(`Speichern in der Datenbank fehlgeschlagen: ${dbFehler.message}`);
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Preis für eine neue Bestellung. Der Geschwisterpreis gilt, wenn der Link von einer
 * bezahlten Bestellung stammt, die höchstens `geschwisterTage` Tage alt ist.
 */
export async function ermittlePreis(geschwisterVon?: string | null) {
  if (geschwisterVon && UUID.test(geschwisterVon)) {
    const { data } = await supabase().from("bestellungen").select("bezahlt_am").eq("id", geschwisterVon).maybeSingle<{ bezahlt_am: string | null }>();
    const grenze = Date.now() - geschwisterTage * 24 * 3600 * 1000;
    if (data?.bezahlt_am && new Date(data.bezahlt_am).getTime() > grenze) {
      return { preisCent: geschwisterpreisCent, geschwisterVon };
    }
  }
  return { preisCent, geschwisterVon: null };
}

/**
 * Zahlung ist eingegangen: Bestellung freigeben und Video starten.
 * Wird vom Stripe-Webhook UND von der Statusseite aufgerufen – passiert aber nur einmal,
 * weil nur eine Bestellung mit Status "wartet_auf_zahlung" umgestellt wird.
 */
export async function bestaetigeZahlung(id: string, betragCent: number | null, sitzung?: Stripe.Checkout.Session) {
  const { data } = await supabase()
    .from("bestellungen")
    .update({ status: "neu", bezahlt_am: new Date().toISOString(), bezahlt_cent: betragCent })
    .eq("id", id).eq("status", "wartet_auf_zahlung").select("id");
  if (!data?.length) return false;
  console.log(`💶 Zahlung für Bestellung ${id} eingegangen (${((betragCent ?? 0) / 100).toFixed(2)} €) – Video wird erstellt`);
  after(() => produziereVideo(id));
  // Kauf an Meta melden – nur hier, also nur einmal pro Bestellung und nur nach geprüfter Zahlung (und nur mit Einwilligung)
  if (sitzung) after(() => meldeKauf(id, sitzung, process.env.SEITEN_URL || "https://post-vom-nordpol.de"));
  return true;
}

/** Fragt bei Stripe nach, ob eine offene Bestellung inzwischen bezahlt wurde. */
async function pruefeZahlung(b: BestellungZeile) {
  if (b.status !== "wartet_auf_zahlung" || !b.stripe_sitzung_id || !stripeEingerichtet()) return;
  try {
    const { bezahlt, betragCent, sitzung } = await istBezahlt(b.stripe_sitzung_id);
    if (bezahlt) await bestaetigeZahlung(b.id, betragCent, sitzung);
  } catch (e) {
    console.error("Zahlungsabfrage bei Stripe fehlgeschlagen:", e instanceof Error ? e.message : e);
  }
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
    const render = await starteRender(baueRenderScript(szenen, fotoUrls, { vorname: b.vorname, alter: Number(b.angaben?.alter) || undefined }), id, webhookAdresse());
    await db.from("bestellungen").update({ status: "in_arbeit", render_id: render.id }).eq("id", id);
    console.log(`🎬 Video für ${b.vorname} wird erstellt (Creatomate-Render ${render.id})`);
  } catch (e) {
    const meldung = e instanceof Error ? e.message : String(e);
    console.error(`❌ Video konnte nicht erstellt werden: ${meldung}`);
    await db.from("bestellungen").update({ status: "fehler", fehler: meldung }).eq("id", id);
  }
}

/** Adresse der Website für Links in E-Mails (lokal: http://localhost:3000) */
export function seitenAdresse() {
  return (process.env.SEITEN_URL || "http://localhost:3000").replace(/\/$/, "");
}

/** Löscht alle Dateien in einem Ordner eines Speichers */
async function loescheOrdner(bucket: string, ordner: string) {
  const db = supabase();
  const { data } = await db.storage.from(bucket).list(ordner, { limit: 100 });
  if (data?.length) await db.storage.from(bucket).remove(data.map((d) => `${ordner}/${d.name}`));
}

/** Schickt die E-Mail, falls noch nicht geschehen. Fehler werden nur gemeldet (die Wartung versucht es später erneut). */
async function sendeEmailFallsNoetig(b: BestellungZeile) {
  if (b.email_gesendet_am) return;
  if (!emailEingerichtet()) {
    console.warn("ℹ️  E-Mail nicht verschickt: RESEND_API_KEY fehlt.");
    return;
  }
  try {
    await sendeVideoEmail(b.email, b.vorname, `${seitenAdresse()}/video/${b.id}`, b.loeschen_am);
    await supabase().from("bestellungen").update({ email_gesendet_am: new Date().toISOString() }).eq("id", b.id);
    console.log(`📧 E-Mail an ${b.email} verschickt`);
  } catch (e) {
    console.error(`❌ ${e instanceof Error ? e.message : e}`);
  }
}

/**
 * Video fertig: in den eigenen Speicher (Supabase) übernehmen, Sprachaufnahmen löschen, E-Mail schicken.
 * Wird von Webhook, Statusseite und Wartung aufgerufen – die "kopiere"-Sperre sorgt dafür,
 * dass das nur einmal passiert, auch wenn mehrere gleichzeitig fragen.
 */
/** Hat Supabase die Datei abgelehnt, weil sie zu groß ist? */
function zuGross(error: { message?: string; statusCode?: string | number }) {
  return String(error.statusCode) === "413" || /maximum allowed size|too large|payload/i.test(error.message ?? "");
}

async function schliesseAb(bestellungId: string, videoUrl: string) {
  const db = supabase();
  const { data: gesperrt } = await db
    .from("bestellungen").update({ status: "kopiere" })
    .eq("id", bestellungId).eq("status", "in_arbeit").select("*");
  const b = gesperrt?.[0] as BestellungZeile | undefined;
  if (!b) return; // erledigt gerade jemand anderes oder ist schon fertig

  try {
    const antwort = await fetch(videoUrl);
    if (!antwort.ok) throw new Error(`Video konnte nicht von Creatomate geladen werden (${antwort.status})`);
    const video = await antwort.arrayBuffer();
    const pfad = `${bestellungId}.mp4`;
    const { error } = await db.storage.from(VIDEO_BUCKET).upload(pfad, video, { contentType: "video/mp4", upsert: true });
    if (error && (zuGross(error) || video.byteLength > 50 * 1024 * 1024)) {
      // Der kostenlose Supabase-Tarif nimmt nur Dateien bis 50 MB an. Statt ewig zu warten,
      // bekommen die Eltern den Film direkt aus dem Creatomate-Speicher.
      await db.from("bestellungen").update({ status: "fertig", video_pfad: null, video_url: videoUrl }).eq("id", bestellungId);
      console.warn(`⚠️  Video für ${b.vorname} ist ${(video.byteLength / 1024 / 1024).toFixed(1)} MB – zu groß für Supabase, Link direkt von Creatomate.`);
      await loescheOrdner(AUDIO_BUCKET, bestellungId).catch(() => {});
      await sendeEmailFallsNoetig(b);
      return;
    }
    if (error) throw new Error(`Video-Upload fehlgeschlagen: ${error.message}`);

    await db.from("bestellungen").update({ status: "fertig", video_pfad: pfad, video_url: null }).eq("id", bestellungId);
    console.log(`✅ Video für ${b.vorname} fertig und gespeichert (${(video.byteLength / 1024 / 1024).toFixed(1)} MB)`);

    // Sprachaufnahmen werden nicht mehr gebraucht (Datensparsamkeit)
    await loescheOrdner(AUDIO_BUCKET, bestellungId).catch(() => {});

    await sendeEmailFallsNoetig(b);
  } catch (e) {
    // Zurück auf "in_arbeit" – beim nächsten Nachfragen wird es erneut versucht
    await db.from("bestellungen").update({ status: "in_arbeit" }).eq("id", bestellungId);
    console.error(`❌ Abschluss fehlgeschlagen, wird erneut versucht: ${e instanceof Error ? e.message : e}`);
  }
}

/** Verarbeitet das Ergebnis von Creatomate (aus Webhook, Statusabfrage oder Wartung). */
export async function verarbeiteRenderStatus(bestellungId: string, render: RenderStatus) {
  if (render.status === "succeeded" && render.url) {
    await schliesseAb(bestellungId, render.url);
  } else if (render.status === "failed") {
    await supabase().from("bestellungen").update({ status: "fehler", fehler: render.error_message ?? "Unbekannter Fehler" }).eq("id", bestellungId);
    console.error(`❌ Creatomate konnte das Video nicht erstellen: ${render.error_message}`);
  }
}

/** Fragt bei Creatomate nach, falls das Video noch in Arbeit ist. */
async function pruefeRender(b: BestellungZeile) {
  if (b.status !== "in_arbeit" || !b.render_id) return;
  try {
    const render = await holeRender(b.render_id);
    if (render.status === "succeeded" || render.status === "failed") await verarbeiteRenderStatus(b.id, render);
  } catch (e) {
    console.error("Statusabfrage bei Creatomate fehlgeschlagen:", e);
  }
}

/** Liest eine Bestellung. Ist das Video noch in Arbeit, wird bei Creatomate nachgefragt. */
export async function holeBestellungMitStatus(id: string): Promise<BestellungZeile | null> {
  const db = supabase();
  const lies = async () => (await db.from("bestellungen").select("*").eq("id", id).maybeSingle<BestellungZeile>()).data;
  const b = await lies();
  if (!b) return null;
  if (b.status === "in_arbeit") {
    await pruefeRender(b);
    return lies();
  }
  if (b.status === "wartet_auf_zahlung") {
    await pruefeZahlung(b);
    return lies();
  }
  return b;
}

/** Löscht eine Bestellung vollständig: Fotos, Sprachaufnahmen, Video und Datenbankeintrag. */
export async function loescheBestellung(id: string) {
  const db = supabase();
  await loescheOrdner(FOTO_BUCKET, id);
  await loescheOrdner(AUDIO_BUCKET, id);
  await db.storage.from(VIDEO_BUCKET).remove([`${id}.mp4`]);
  const { error } = await db.from("bestellungen").delete().eq("id", id);
  if (error) throw new Error(`Löschen von ${id} fehlgeschlagen: ${error.message}`);
}

/**
 * Tägliche Wartung:
 *  1. Abgelaufene Bestellungen (älter als 30 Tage) vollständig löschen
 *  2. Hängengebliebene Videos bei Creatomate nachfragen
 *  3. Nicht verschickte E-Mails erneut versuchen
 *  4. Nie bezahlte Bestellungen nach 24 Stunden löschen (Datensparsamkeit)
 */
export async function wartung() {
  const db = supabase();
  const bericht = { geloescht: 0, unbezahltGeloescht: 0, nachgefragt: 0, emailsNachgeholt: 0, fehler: [] as string[] };

  const { data: abgelaufen } = await db.from("bestellungen").select("id").lt("loeschen_am", new Date().toISOString()).limit(200);
  for (const { id } of abgelaufen ?? []) {
    try {
      await loescheBestellung(id);
      bericht.geloescht++;
    } catch (e) {
      bericht.fehler.push(String(e));
    }
  }

  const gestern = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const { data: unbezahlt } = await db.from("bestellungen").select("*").eq("status", "wartet_auf_zahlung").lt("erstellt_am", gestern).limit(200);
  for (const b of (unbezahlt ?? []) as BestellungZeile[]) {
    try {
      await pruefeZahlung(b); // zur Sicherheit: vielleicht doch bezahlt?
      const { data: noch } = await db.from("bestellungen").select("status").eq("id", b.id).single<{ status: string }>();
      if (noch?.status !== "wartet_auf_zahlung") continue;
      await loescheBestellung(b.id);
      bericht.unbezahltGeloescht++;
    } catch (e) {
      bericht.fehler.push(String(e));
    }
  }

  // Falls ein Abschluss mittendrin abgebrochen wurde (z. B. Server-Neustart): erneut freigeben
  await db.from("bestellungen").update({ status: "in_arbeit" }).eq("status", "kopiere");

  const { data: offen } = await db.from("bestellungen").select("*").eq("status", "in_arbeit").limit(50);
  for (const b of (offen ?? []) as BestellungZeile[]) {
    await pruefeRender(b);
    bericht.nachgefragt++;
  }

  const { data: ohneEmail } = await db.from("bestellungen").select("*").eq("status", "fertig").is("email_gesendet_am", null).limit(50);
  for (const b of (ohneEmail ?? []) as BestellungZeile[]) {
    await sendeEmailFallsNoetig(b);
    bericht.emailsNachgeholt++;
  }

  console.log(`🧹 Wartung: ${bericht.geloescht} gelöscht, ${bericht.unbezahltGeloescht} unbezahlte gelöscht, ${bericht.nachgefragt} nachgefragt, ${bericht.emailsNachgeholt} E-Mails geprüft`);
  return bericht;
}
