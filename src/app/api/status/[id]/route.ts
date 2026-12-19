/** Liefert den Stand einer Bestellung (für die Statusseite, fragt alle paar Sekunden). */
import { NextResponse } from "next/server";
import { VIDEO_BUCKET, supabase, supabaseEingerichtet } from "@/lib/supabase";
import { holeBestellungMitStatus } from "@/lib/videoauftrag";
import { geschwisterTage } from "@/config/preise";

/** Stimme für den ganzen Film erzeugen kann etwas dauern */
export const maxDuration = 300;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id) || !supabaseEingerichtet()) {
    return NextResponse.json({ status: "unbekannt" }, { status: 404 });
  }
  const b = await holeBestellungMitStatus(id);
  if (!b) return NextResponse.json({ status: "unbekannt" }, { status: 404 });

  // Zeitlich begrenzte Links zum Anschauen und Herunterladen (6 Stunden gültig)
  let videoUrl: string | null = null;
  let downloadUrl: string | null = null;
  if (b.status === "fertig" && b.video_pfad) {
    const speicher = supabase().storage.from(VIDEO_BUCKET);
    const dateiname = `Weihnachtsmann-Video-${b.vorname.replace(/[^\p{L}\-]/gu, "")}.mp4`;
    videoUrl = (await speicher.createSignedUrl(b.video_pfad, 6 * 3600)).data?.signedUrl ?? null;
    downloadUrl = (await speicher.createSignedUrl(b.video_pfad, 6 * 3600, { download: dateiname })).data?.signedUrl ?? null;
  } else if (b.status === "fertig" && b.video_url) {
    // Video liegt bei Creatomate (zu groß für Supabase): Download über unsere eigene Adresse,
    // sonst öffnet der Browser es nur zum Abspielen
    videoUrl = b.video_url;
    downloadUrl = `/api/download/${id}`;
  }

  return NextResponse.json(
    {
      status: b.status, vorname: b.vorname, videoUrl, downloadUrl, loeschenAm: b.loeschen_am,
      preisCent: b.preis_cent,
      // Geschwisterpreis anbieten, solange die Bezahlung nicht zu lange her ist
      geschwisterBis: b.bezahlt_am ? new Date(new Date(b.bezahlt_am).getTime() + geschwisterTage * 86400000).toISOString() : null,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
