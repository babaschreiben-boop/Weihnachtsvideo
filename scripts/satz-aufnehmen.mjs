/**
 * Nimmt EINMALIG den festen Satz des Weihnachtsmanns für Szene 09 auf
 * (dort bewegt er die Lippen passend dazu) und legt ihn in Supabase ab:
 *   vorlagen/film/szene-09-satz.mp3
 *
 * Starten:  npm run satz-aufnehmen
 * Braucht ELEVENLABS_API_KEY, ELEVENLABS_VOICE_ID, SUPABASE_URL und SUPABASE_SECRET_KEY in .env.local.
 *
 * Wichtig: Wird der Satz geändert, muss auch die Lippenbewegung neu erstellt werden.
 */
import { readFile, writeFile, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import ffmpeg from "ffmpeg-static";
import { createClient } from "@supabase/supabase-js";

export const SATZ =
  "Hier spricht der Weihnachtsmann, direkt vom Nordpol. Heute erzähle ich dir eine ganz besondere Geschichte. Denn sie handelt von dir.";
const VORLAUF = 1.0; // Sekunden Stille vor dem Satz (er schaut erst auf)

const ausfuehren = promisify(execFile);
const schluessel = process.env.ELEVENLABS_API_KEY?.trim();
const stimme = process.env.ELEVENLABS_VOICE_ID?.trim();
const url = process.env.SUPABASE_URL?.trim();
const supaSchluessel = process.env.SUPABASE_SECRET_KEY?.trim();
if (!schluessel || !stimme || !url || !supaSchluessel) {
  console.error("❌ In .env.local fehlt ELEVENLABS_API_KEY, ELEVENLABS_VOICE_ID, SUPABASE_URL oder SUPABASE_SECRET_KEY");
  process.exit(1);
}

console.log("🎙️  Der Weihnachtsmann spricht den Satz …");
const antwort = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(stimme)}?output_format=mp3_44100_128`, {
  method: "POST",
  headers: { "xi-api-key": schluessel, "Content-Type": "application/json", Accept: "audio/mpeg" },
  body: JSON.stringify({
    text: SATZ,
    model_id: process.env.ELEVENLABS_MODEL || "eleven_turbo_v2_5",
    language_code: "de",
    voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.3 },
  }),
});
if (!antwort.ok) {
  console.error(`❌ ElevenLabs-Fehler ${antwort.status}: ${(await antwort.text()).slice(0, 300)}`);
  process.exit(1);
}

const ordner = await mkdtemp(join(tmpdir(), "satz-"));
try {
  const roh = join(ordner, "roh.mp3");
  const fertig = join(ordner, "satz.mp3");
  await writeFile(roh, new Uint8Array(await antwort.arrayBuffer()));
  const ms = Math.round(VORLAUF * 1000);
  await ausfuehren(ffmpeg, ["-v", "error", "-y", "-i", roh, "-af", `adelay=${ms}|${ms},apad=pad_dur=0.5`, "-ar", "48000", "-ac", "1", "-c:a", "libmp3lame", "-b:a", "192k", fertig]);
  const daten = new Uint8Array(await readFile(fertig));

  const basis = new URL(url).origin;
  const db = createClient(basis, supaSchluessel, { auth: { persistSession: false } });
  const { error } = await db.storage.from("vorlagen").upload("film/szene-09-satz.mp3", daten, { contentType: "audio/mpeg", upsert: true });
  if (error) throw new Error(error.message);
  console.log("\n🎉 Fertig! Der Satz liegt jetzt in Supabase (vorlagen/film/szene-09-satz.mp3).");
  console.log("   Sag Claude Bescheid, dann wird die Lippenbewegung erstellt.");
} finally {
  await rm(ordner, { recursive: true, force: true });
}
