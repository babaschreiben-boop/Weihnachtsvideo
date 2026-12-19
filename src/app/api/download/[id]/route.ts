/**
 * Lädt das fertige Video als Datei herunter (statt es im Browser nur abzuspielen).
 *
 * Liegt das Video bei Creatomate (zu groß für den kostenlosen Supabase-Speicher), ignorieren
 * Browser das "download"-Attribut, weil die Datei auf einer fremden Adresse liegt. Deshalb
 * reichen wir sie hier durch und sagen dem Browser ausdrücklich: "Das ist ein Download".
 */
import { VIDEO_BUCKET, supabase, supabaseEingerichtet } from "@/lib/supabase";
import { holeBestellungMitStatus } from "@/lib/videoauftrag";

/** Ein Film ist gut 100 MB groß, das Durchreichen kann etwas dauern */
export const maxDuration = 300;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id) || !supabaseEingerichtet()) return new Response("Nicht gefunden", { status: 404 });
  const b = await holeBestellungMitStatus(id);
  if (!b || b.status !== "fertig") return new Response("Nicht gefunden", { status: 404 });

  const name = b.vorname.replace(/[^\p{L}\-]/gu, "") || "Kind";
  const dateiname = `Weihnachtsmann-Video-${name}.mp4`;

  // Video liegt in Supabase: dort gibt es einen fertigen Download-Link
  if (b.video_pfad) {
    const { data } = await supabase().storage.from(VIDEO_BUCKET).createSignedUrl(b.video_pfad, 6 * 3600, { download: dateiname });
    if (!data) return new Response("Nicht gefunden", { status: 404 });
    return Response.redirect(data.signedUrl, 302);
  }
  if (!b.video_url) return new Response("Nicht gefunden", { status: 404 });

  // Video liegt bei Creatomate: durchreichen
  const quelle = await fetch(b.video_url);
  if (!quelle.ok || !quelle.body) return new Response("Video nicht erreichbar", { status: 502 });
  const kopf = new Headers({
    "Content-Type": "video/mp4",
    "Content-Disposition": `attachment; filename="${dateiname.replace(/[^\x20-\x7e]/g, "_")}"; filename*=UTF-8''${encodeURIComponent(dateiname)}`,
    "Cache-Control": "private, no-store",
  });
  const laenge = quelle.headers.get("content-length");
  if (laenge) kopf.set("Content-Length", laenge);
  return new Response(quelle.body, { headers: kopf });
}
