/**
 * Verbindung zu Supabase (Datenbank + Fotospeicher). Nur auf dem Server verwenden!
 * Braucht SUPABASE_URL und SUPABASE_SECRET_KEY in .env.local bzw. bei Vercel.
 */
import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export const FOTO_BUCKET = "fotos";
export const AUDIO_BUCKET = "audio";
export const VIDEO_BUCKET = "videos";

let client: SupabaseClient | null = null;

export function supabaseEingerichtet() {
  return !!(process.env.SUPABASE_URL && process.env.SUPABASE_SECRET_KEY);
}

/**
 * Macht aus z. B. "https://abc.supabase.co/rest/v1/" die reine Adresse "https://abc.supabase.co".
 * Supabase zeigt an manchen Stellen die längere Adresse an – die würde sonst Fehler verursachen.
 */
function saubereAdresse(roh: string): string {
  try {
    return new URL(roh.trim()).origin;
  } catch {
    throw new Error(`SUPABASE_URL ist keine gültige Adresse. Sie muss so aussehen: https://abcdefgh.supabase.co`);
  }
}

export function supabase(): SupabaseClient {
  if (!supabaseEingerichtet()) throw new Error("Supabase ist nicht eingerichtet (SUPABASE_URL / SUPABASE_SECRET_KEY fehlen).");
  client ??= createClient(saubereAdresse(process.env.SUPABASE_URL!), process.env.SUPABASE_SECRET_KEY!.trim(), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}

export type BestellungZeile = {
  id: string;
  erstellt_am: string;
  status: "wartet_auf_zahlung" | "neu" | "in_arbeit" | "kopiere" | "fertig" | "fehler";
  vorname: string;
  email: string;
  angaben: Record<string, unknown>;
  skript: { id: string; text: string; sprechText?: string; foto?: string }[];
  fotos: string[];
  render_id: string | null;
  video_url: string | null;
  video_pfad: string | null;
  email_gesendet_am: string | null;
  stripe_sitzung_id: string | null;
  preis_cent: number | null;
  bezahlt_cent: number | null;
  bezahlt_am: string | null;
  geschwister_von: string | null;
  fehler: string | null;
  loeschen_am: string;
};
