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
  if (!apiKey || !voiceId) {
    return NextResponse.json({ testmodus: true, text });
  }

  const schluessel = text.toLowerCase();
  const gemerkt = cache.get(schluessel);
  if (gemerkt) {
    return new Response(gemerkt, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" } });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "lokal";
  if (zuVieleAnfragen(ip)) {
    return NextResponse.json({ meldung: "Der Weihnachtsmann braucht eine kleine Pause. Bitte versuche es in ein paar Minuten noch einmal." }, { status: 429 });
  }

  const fehlerAntwort = () =>
    NextResponse.json({ meldung: "Die Stimme ist gerade nicht erreichbar. Bitte versuche es später noch einmal." }, { status: 502 });

  let antwort: Response;
  try {
    antwort = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}?output_format=mp3_44100_128`,
    {
      method: "POST",
      headers: { "xi-api-key": apiKey, "Content-Type": "application/json", Accept: "audio/mpeg" },
      body: JSON.stringify({
        text,
        model_id: "eleven_multilingual_v2",
        voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.3 },
      }),
    },
    );
  } catch (e) {
    console.error("ElevenLabs nicht erreichbar:", e);
    return fehlerAntwort();
  }

  if (!antwort.ok) {
    // 401 = API-Schlüssel falsch, 404 = Voice-ID falsch, 429/402 = Guthaben aufgebraucht
    console.error("ElevenLabs-Fehler:", antwort.status, await antwort.text().catch(() => ""));
    return fehlerAntwort();
  }

  const audio = await antwort.arrayBuffer();
  if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value!);
  cache.set(schluessel, audio);
  return new Response(audio, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" } });
}
