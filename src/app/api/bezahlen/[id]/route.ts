/** Neue Bezahlseite für eine Bestellung, deren Zahlung abgebrochen wurde. */
import { NextResponse } from "next/server";
import { supabase, supabaseEingerichtet, type BestellungZeile } from "@/lib/supabase";
import { erstelleBezahlseite, stripeEingerichtet } from "@/lib/stripe";
import { preisCent } from "@/config/preise";
import { trackingAlsMetadaten, trackingAusAnfrage } from "@/lib/meta-capi";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id) || !supabaseEingerichtet() || !stripeEingerichtet()) {
    return NextResponse.json({ meldung: "Nicht gefunden." }, { status: 404 });
  }
  const db = supabase();
  const { data: b } = await db.from("bestellungen").select("*").eq("id", id).maybeSingle<BestellungZeile>();
  if (!b) return NextResponse.json({ meldung: "Diese Bestellung gibt es nicht (mehr)." }, { status: 404 });
  if (b.status !== "wartet_auf_zahlung") return NextResponse.json({ meldung: "Diese Bestellung ist bereits bezahlt." }, { status: 409 });

  try {
    const seite = await erstelleBezahlseite({
      bestellungId: id,
      vorname: b.vorname,
      email: b.email,
      preisCent: b.preis_cent ?? preisCent,
      geschwister: !!b.geschwister_von,
      seitenUrl: new URL(request.url).origin,
      // Einwilligung neu vermerken, damit ein Kauf über diese neue Bezahlseite gemeldet werden darf
      tracking: trackingAlsMetadaten(trackingAusAnfrage(request)),
    });
    await db.from("bestellungen").update({ stripe_sitzung_id: seite.sitzungId }).eq("id", id);
    return NextResponse.json({ zahlungsUrl: seite.url });
  } catch (e) {
    console.error("❌ Bezahlseite konnte nicht erstellt werden:", e instanceof Error ? e.message : e);
    return NextResponse.json({ meldung: "Die Bezahlseite konnte nicht geöffnet werden. Bitte versuche es gleich noch einmal." }, { status: 502 });
  }
}
