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

/** Übersetzt ElevenLabs-Fehler in verständliche Hinweise fürs Terminal */
function erklaereFehler(status: number, details: string): string {
  const d = details.toLowerCase();
  if (d.includes("voice_not_found") || status === 404)
    return "Die Voice-ID wurde nicht gefunden. Prüfe ELEVENLABS_VOICE_ID und ob die Stimme unter \"My Voices\" gespeichert ist.";
  if (d.includes("paid_plan_required") || d.includes("library voices") || status === 402)
    return "Diese Stimme aus der Voice Library ist im kostenlosen Tarif per API nicht nutzbar. Wähle eine Standardstimme oder buche den Starter-Tarif.";
  if (d.includes("quota") || d.includes("credits"))
    return "Das Guthaben ist aufgebraucht (oder die Credit-Grenze des Schlüssels ist erreicht).";
  if (d.includes("missing_permissions") || d.includes("permission"))
    return "Dem API-Schlüssel fehlt das Recht \"Text to Speech\". Bei ElevenLabs unter API Keys bearbeiten.";
  if (status === 401) return "Der API-Schlüssel ist ungültig. Prüfe ELEVENLABS_API_KEY (keine Leerzeichen, keine Anführungszeichen).";
  if (status === 429) return "Zu viele Anfragen auf einmal. Kurz warten und erneut versuchen.";
  return "Unbekannter Fehler, siehe Originalmeldung.";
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
    console.warn(
      `ℹ️  Testmodus (Computerstimme): ${!apiKey ? "ELEVENLABS_API_KEY" : "ELEVENLABS_VOICE_ID"} fehlt. ` +
        "Prüfe, ob die Datei genau .env.local heißt, im Projektordner liegt und die Website danach neu gestartet wurde.",
    );
    return NextResponse.json({ testmodus: true, text });
  }

  // Modell mit fester Spracheinstellung. Kann über ELEVENLABS_MODEL geändert werden.
  const modell = process.env.ELEVENLABS_MODEL || "eleven_turbo_v2_5";
  const schluessel = `${modell}|${voiceId}|${text.toLowerCase()}`;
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
        model_id: modell,
        // Sprache fest auf Deutsch stellen, damit Namen nicht englisch ausgesprochen werden
        language_code: "de",
        voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.3 },
      }),
    },
    );
  } catch (e) {
    console.error("ElevenLabs nicht erreichbar:", e);
    return fehlerAntwort();
  }

  if (!antwort.ok) {
    const details = await antwort.text().catch(() => "");
    console.error(`❌ ElevenLabs-Fehler ${antwort.status}: ${erklaereFehler(antwort.status, details)}`);
    console.error(`   Originalmeldung: ${details.slice(0, 300)}`);
    return fehlerAntwort();
  }

  const audio = await antwort.arrayBuffer();
  if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value!);
  cache.set(schluessel, audio);
  return new Response(audio, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" } });
}
