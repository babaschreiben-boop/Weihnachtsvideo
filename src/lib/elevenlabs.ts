/**
 * Verbindung zu ElevenLabs: macht aus Text die Weihnachtsmann-Stimme.
 * Wird vom "Anhören"-Knopf UND für das Video verwendet – damit klingt beides gleich.
 */
import "server-only";

export function elevenlabsEingerichtet() {
  return !!(process.env.ELEVENLABS_API_KEY && process.env.ELEVENLABS_VOICE_ID);
}

export function elevenlabsModell() {
  return process.env.ELEVENLABS_MODEL || "eleven_turbo_v2_5";
}

/** Übersetzt ElevenLabs-Fehler in verständliche Hinweise fürs Terminal */
export function erklaereElevenlabsFehler(status: number, details: string): string {
  const d = details.toLowerCase();
  if (d.includes("voice_not_found") || status === 404)
    return "Die Voice-ID wurde nicht gefunden. Prüfe ELEVENLABS_VOICE_ID und ob die Stimme unter \"My Voices\" gespeichert ist.";
  if (d.includes("paid_plan_required") || d.includes("library voices") || status === 402)
    return "Diese Stimme aus der Voice Library ist im kostenlosen Tarif per API nicht nutzbar. Wähle eine Standardstimme oder buche den Starter-Tarif.";
  if (d.includes("quota") || d.includes("credits"))
    return "Das ElevenLabs-Guthaben ist aufgebraucht (oder die Credit-Grenze des Schlüssels ist erreicht).";
  if (d.includes("missing_permissions") || d.includes("permission"))
    return "Dem API-Schlüssel fehlt das Recht \"Text to Speech\". Bei ElevenLabs unter API Keys bearbeiten.";
  if (status === 401) return "Der ElevenLabs-API-Schlüssel ist ungültig. Prüfe ELEVENLABS_API_KEY.";
  if (status === 429) return "Zu viele Anfragen auf einmal bei ElevenLabs.";
  return "Unbekannter Fehler, siehe Originalmeldung.";
}

export class ElevenlabsFehler extends Error {}

/**
 * Erzeugt gesprochenen Text als MP3 (128 kbit/s, konstant).
 * Gibt die Audiodaten und die Länge in Sekunden zurück.
 */
export async function sprich(text: string, versuche = 3): Promise<{ audio: ArrayBuffer; dauer: number }> {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  const voiceId = process.env.ELEVENLABS_VOICE_ID;
  if (!apiKey || !voiceId) throw new ElevenlabsFehler("ElevenLabs ist nicht eingerichtet (ELEVENLABS_API_KEY / ELEVENLABS_VOICE_ID fehlen).");

  let antwort: Response;
  try {
    antwort = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}?output_format=mp3_44100_128`,
      {
        method: "POST",
        headers: { "xi-api-key": apiKey, "Content-Type": "application/json", Accept: "audio/mpeg" },
        body: JSON.stringify({
          text,
          model_id: elevenlabsModell(),
          // Sprache fest auf Deutsch stellen, damit Namen nicht englisch ausgesprochen werden
          language_code: "de",
          voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.3 },
        }),
      },
    );
  } catch (e) {
    throw new ElevenlabsFehler(`ElevenLabs nicht erreichbar: ${e}`);
  }

  if (antwort.status === 429 && versuche > 1) {
    // Zu viele gleichzeitige Anfragen: kurz warten und nochmal
    await new Promise((r) => setTimeout(r, 2000));
    return sprich(text, versuche - 1);
  }
  if (!antwort.ok) {
    const details = await antwort.text().catch(() => "");
    throw new ElevenlabsFehler(
      `ElevenLabs-Fehler ${antwort.status}: ${erklaereElevenlabsFehler(antwort.status, details)}\n   Originalmeldung: ${details.slice(0, 300)}`,
    );
  }

  const audio = await antwort.arrayBuffer();
  // Bei 128 kbit/s sind es 16.000 Bytes pro Sekunde
  const dauer = Math.round((audio.byteLength / 16000) * 100) / 100;
  return { audio, dauer };
}
