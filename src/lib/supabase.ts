/**
 * Verbindung zu Supabase (Datenbank + Fotospeicher). Nur auf dem Server verwenden!
 * Braucht SUPABASE_URL und SUPABASE_SECRET_KEY in .env.local bzw. bei Vercel.
 */
import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export const FOTO_BUCKET = "fotos";

let client: SupabaseClient | null = null;

export function supabaseEingerichtet() {
  return !!(process.env.SUPABASE_URL && process.env.SUPABASE_SECRET_KEY);
}

export function supabase(): SupabaseClient {
  if (!supabaseEingerichtet()) throw new Error("Supabase ist nicht eingerichtet (SUPABASE_URL / SUPABASE_SECRET_KEY fehlen).");
  client ??= createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}

export type BestellungZeile = {
  id: string;
  erstellt_am: string;
  status: "neu" | "in_arbeit" | "fertig" | "fehler";
  vorname: string;
  email: string;
  angaben: Record<string, unknown>;
  skript: { id: string; text: string; foto?: string }[];
  fotos: string[];
  render_id: string | null;
  video_url: string | null;
  fehler: string | null;
  loeschen_am: string;
};
