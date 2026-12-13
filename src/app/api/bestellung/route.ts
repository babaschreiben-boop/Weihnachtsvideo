/**
 * Nimmt eine Bestellung entgegen.
 *
 * Sind Supabase und Creatomate eingerichtet: Fotos speichern, Bestellung anlegen, Video starten.
 * Sonst (Testmodus): Beim lokalen Testen wird die Bestellung im Ordner "lokale-bestellungen" gespeichert.
 */
import { NextResponse, after } from "next/server";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { type Angaben, type FotoFeld, baueSkript, fotoFelder, pruefeAngaben } from "@/lib/bestellung";
import { supabaseEingerichtet } from "@/lib/supabase";
import { creatomateEingerichtet } from "@/lib/creatomate";
import { erstelleVideoauftrag, produziereVideo } from "@/lib/videoauftrag";

const MAX_FOTO_BYTES = 5 * 1024 * 1024;

function istBild(bytes: Uint8Array) {
  const jpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const png = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  return jpeg || png;
}

export async function POST(request: Request) {
  let formular: FormData;
  try {
    formular = await request.formData();
  } catch {
    return NextResponse.json({ meldung: "Die Daten konnten nicht gelesen werden." }, { status: 400 });
  }

  let angaben: Partial<Angaben>;
  try {
    angaben = JSON.parse(String(formular.get("angaben") ?? "{}"));
  } catch {
    return NextResponse.json({ meldung: "Ungültige Angaben." }, { status: 400 });
  }

  // Fotos einlesen und prüfen
  const fotos: Partial<Record<FotoFeld, Uint8Array>> = {};
  for (const { feld } of fotoFelder) {
    const datei = formular.get(`foto_${feld}`);
    if (!(datei instanceof Blob) || datei.size === 0) continue;
    if (datei.size > MAX_FOTO_BYTES) {
      return NextResponse.json({ meldung: "Ein Foto ist zu groß.", fehler: { [`foto_${feld}`]: "Dieses Foto ist zu groß." } }, { status: 400 });
    }
    const bytes = new Uint8Array(await datei.arrayBuffer());
    if (!istBild(bytes)) {
      return NextResponse.json({ meldung: "Eine Datei ist kein Bild.", fehler: { [`foto_${feld}`]: "Bitte nur JPG- oder PNG-Bilder." } }, { status: 400 });
    }
    fotos[feld] = bytes;
  }

  const fotoVorhanden = Object.fromEntries(Object.keys(fotos).map((k) => [k, true]));
  const fehler = pruefeAngaben(angaben, fotoVorhanden);
  if (Object.keys(fehler).length > 0) {
    return NextResponse.json({ meldung: "Bitte prüfe die rot markierten Felder.", fehler }, { status: 400 });
  }

  const id = randomUUID();
  const vorname = angaben.vorname!.trim();
  const email = angaben.email!.trim();
  const sauber = { ...angaben, vorname, email };
  const skript = baueSkript(sauber, fotoVorhanden);

  // ---------- Echter Ablauf: Supabase + Creatomate ----------
  if (supabaseEingerichtet() && creatomateEingerichtet()) {
    try {
      await erstelleVideoauftrag({ id, vorname, email, angaben: sauber, skript, fotos });
      // Stimme + Video laufen weiter, nachdem die Eltern schon die Statusseite sehen
      after(() => produziereVideo(id));
      return NextResponse.json({ ok: true, id, statusSeite: `/video/${id}` });
    } catch (e) {
      console.error("❌ Bestellung fehlgeschlagen:", e instanceof Error ? e.message : e);
      return NextResponse.json({ meldung: "Beim Erstellen des Videos ist ein Fehler aufgetreten. Bitte versuche es später noch einmal." }, { status: 500 });
    }
  }

  // ---------- Testmodus: nur lokal speichern ----------
  if (!process.env.VERCEL) {
    const erstelltAm = new Date().toISOString();
    const ordner = path.join(process.cwd(), "lokale-bestellungen", `${erstelltAm.slice(0, 19).replace(/:/g, "-")}_${id.slice(0, 8)}`);
    await mkdir(ordner, { recursive: true });
    await writeFile(path.join(ordner, "bestellung.json"), JSON.stringify({ id, erstelltAm, angaben: sauber, fotos: Object.keys(fotos), skript }, null, 2));
    for (const [feld, bytes] of Object.entries(fotos)) {
      await writeFile(path.join(ordner, `${feld}.jpg`), bytes);
    }
    console.log(`ℹ️  Testmodus (Supabase/Creatomate nicht eingerichtet). Bestellung gespeichert in: ${ordner}`);
  }
  return NextResponse.json({ ok: true, id });
}
