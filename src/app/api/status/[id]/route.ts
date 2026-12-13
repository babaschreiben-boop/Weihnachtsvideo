/** Liefert den Stand einer Bestellung (für die Statusseite, fragt alle paar Sekunden). */
import { NextResponse } from "next/server";
import { supabaseEingerichtet } from "@/lib/supabase";
import { holeBestellungMitStatus } from "@/lib/videoauftrag";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id) || !supabaseEingerichtet()) {
    return NextResponse.json({ status: "unbekannt" }, { status: 404 });
  }
  const b = await holeBestellungMitStatus(id);
  if (!b) return NextResponse.json({ status: "unbekannt" }, { status: 404 });

  return NextResponse.json(
    { status: b.status, vorname: b.vorname, videoUrl: b.status === "fertig" ? b.video_url : null, loeschenAm: b.loeschen_am },
    { headers: { "Cache-Control": "no-store" } },
  );
}
