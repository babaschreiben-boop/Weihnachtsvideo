/**
 * Liefert eine kurze Hörprobe: Der Weihnachtsmann sagt den Namen des Kindes.
 *
 * Braucht zwei Einstellungen (in .env.local bzw. bei Vercel):
 *   ELEVENLABS_API_KEY   – dein API-Schlüssel von ElevenLabs
 *   ELEVENLABS_VOICE_ID  – die ID der Weihnachtsmann-Stimme
 * Fehlen sie, antwortet der Server mit "testmodus" und der Browser nimmt
 * ersatzweise seine eingebaute Computerstimme.
 */
import { NextResponse } from "next/server";
import { namenVorschauText } from "@/config/optionen";
import { elevenlabsEingerichtet, elevenlabsModell, sprich } from "@/lib/elevenlabs";

// Schutz vor Missbrauch: höchstens 20 Hörproben pro 10 Minuten und Besucher
const LIMIT = 20;
const ZEITFENSTER_MS = 10 * 60 * 1000;
const anfragen = new Map<string, number[]>();

// Bereits erzeugte Hörproben merken, damit derselbe Name nicht doppelt Guthaben kostet
const cache = new Map<string, ArrayBuffer>();
const CACHE_MAX = 300;

function zuVieleAnfragen(ip: string) {
  const jetzt = Date.now();
  const liste = (anfragen.get(ip) ?? []).filter((t) => jetzt - t < ZEITFENSTER_MS);
  liste.push(jetzt);
  anfragen.set(ip, liste);
  return liste.length > LIMIT;
}

export async function POST(request: Request) {
  const { name } = await request.json().catch(() => ({ name: "" }));
  const sauber = String(name ?? "").trim().replace(/\s+/g, " ");

  if (!sauber || sauber.length > 50 || !/^[\p{L}][\p{L} '\-]*$/u.test(sauber)) {
    return NextResponse.json({ meldung: "Bitte zuerst einen gültigen Namen eingeben." }, { status: 400 });
  }

  const text = namenVorschauText.replaceAll("{name}", sauber);
  const apiKey = process.env.ELEVENLABS_API_KEY;
  const voiceId = process.env.ELEVENLABS_VOICE_ID;
  if (!elevenlabsEingerichtet()) {
    console.warn(
      `ℹ️  Testmodus (Computerstimme): ${!apiKey ? "ELEVENLABS_API_KEY" : "ELEVENLABS_VOICE_ID"} fehlt. ` +
        "Prüfe, ob die Datei genau .env.local heißt, im Projektordner liegt und die Website danach neu gestartet wurde.",
    );
    return NextResponse.json({ testmodus: true, text });
  }

  const schluessel = `${elevenlabsModell()}|${voiceId}|${text.toLowerCase()}`;
  const gemerkt = cache.get(schluessel);
  if (gemerkt) {
    return new Response(gemerkt, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" } });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "lokal";
  if (zuVieleAnfragen(ip)) {
    return NextResponse.json({ meldung: "Der Weihnachtsmann braucht eine kleine Pause. Bitte versuche es in ein paar Minuten noch einmal." }, { status: 429 });
  }

  let audio: ArrayBuffer;
  try {
    ({ audio } = await sprich(text));
  } catch (e) {
    console.error(`❌ ${e instanceof Error ? e.message : e}`);
    return NextResponse.json({ meldung: "Die Stimme ist gerade nicht erreichbar. Bitte versuche es später noch einmal." }, { status: 502 });
  }
  if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value!);
  cache.set(schluessel, audio);
  return new Response(audio, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" } });
}
