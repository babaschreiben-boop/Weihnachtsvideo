/**
 * Nimmt eine Bestellung entgegen.
 *
 * Schritt 1 (jetzt): Die Angaben werden geprüft. Beim lokalen Testen werden sie
 *                    im Ordner "lokale-bestellungen" gespeichert, damit du sie dir ansehen kannst.
 * Schritt 2 (später): Speichern in Supabase und Start der Videoerstellung.
 */
import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { type Angaben, type FotoFeld, baueSkript, fotoFelder, pruefeAngaben } from "@/lib/bestellung";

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
  const bestellung = {
    id,
    erstelltAm: new Date().toISOString(),
    angaben: { ...angaben, vorname: angaben.vorname!.trim(), email: angaben.email!.trim() },
    fotos: Object.keys(fotos),
    skript: baueSkript(angaben, fotoVorhanden),
  };

  // Nur beim lokalen Testen auf deinem Computer speichern (nicht auf Vercel).
  if (!process.env.VERCEL) {
    const ordner = path.join(process.cwd(), "lokale-bestellungen", `${bestellung.erstelltAm.slice(0, 19).replace(/:/g, "-")}_${id.slice(0, 8)}`);
    await mkdir(ordner, { recursive: true });
    await writeFile(path.join(ordner, "bestellung.json"), JSON.stringify(bestellung, null, 2));
    for (const [feld, bytes] of Object.entries(fotos)) {
      await writeFile(path.join(ordner, `${feld}.jpg`), bytes);
    }
    console.log(`✅ Testbestellung gespeichert in: ${ordner}`);
  } else {
    console.log(`✅ Bestellung ${id} geprüft (noch keine Speicherung, kommt in Schritt 2)`);
  }

  return NextResponse.json({ ok: true, id });
}
