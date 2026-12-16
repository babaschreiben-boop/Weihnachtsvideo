/**
 * Tägliche Wartung (Löschen nach 30 Tagen, E-Mails nachholen …).
 * Online ruft Vercel diese Adresse einmal täglich automatisch auf (siehe vercel.json).
 * Lokal kannst du sie zum Testen im Browser öffnen: http://localhost:3000/api/wartung
 */
import { NextResponse } from "next/server";
import { supabaseEingerichtet } from "@/lib/supabase";
import { wartung } from "@/lib/videoauftrag";

export const maxDuration = 300;

export async function GET(request: Request) {
  // Online nur mit geheimem Schlüssel (Vercel schickt ihn automatisch mit, wenn CRON_SECRET gesetzt ist)
  if (process.env.VERCEL) {
    const secret = process.env.CRON_SECRET;
    if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
      return NextResponse.json({ ok: false }, { status: 401 });
    }
  }
  if (!supabaseEingerichtet()) return NextResponse.json({ ok: false, meldung: "Supabase nicht eingerichtet" }, { status: 503 });
  return NextResponse.json({ ok: true, ...(await wartung()) });
}
