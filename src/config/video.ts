/**
 * ============================================================
 *  EINSTELLUNGEN FÜR DAS VIDEO
 * ============================================================
 */

/** Bildgröße. 1280x720 (HD) ist günstig zum Testen, später 1920x1080 (Full HD). */
export const videoBreite = 1280;
export const videoHoehe = 720;

/**
 * Weihnachtsmann-Clips pro Szene.
 * Solange hier nichts eingetragen ist, zeigt das Video einen grünen Platzhalter.
 * Später trägst du hier die Internet-Adressen (URLs) deiner Clips ein, z. B.:
 *   begruessung: "https://…/weihnachtsmann-winkt.mp4",
 * "standard" wird für alle Szenen ohne eigenen Clip verwendet.
 */
export const weihnachtsmannClips: Record<string, string | undefined> = {
  standard: undefined,
  // begruessung: "https://…",
  // alter: "https://…",      (Weihnachtsmann blättert im goldenen Buch)
  // abschied: "https://…",
};

/** Schriftart für Untertitel (Google-Fonts-Name) */
export const schriftart = "Playfair Display";

/** Farben im Video */
export const farben = {
  hintergrund: "#0f2a1f",
  gold: "#d4af37",
  text: "#ffffff",
};

/**
 * Untertitel im Video anzeigen? (true = ja, false = nein)
 * Mit Stimme meist nicht nötig. Zum Testen kann es aber praktisch sein.
 */
export const untertitelAnzeigen = false;

/**
 * Hintergrundmusik.
 * So trägst du sie ein:
 *  1. Lizenzfreie Musik besorgen (z. B. https://pixabay.com/music/ → Suche "christmas"), MP3 herunterladen.
 *  2. In Supabase → Storage → Bucket "vorlagen" → hochladen.
 *  3. Auf die Datei klicken → "Get URL" → Adresse hier zwischen die Anführungszeichen kopieren.
 * Solange url leer ist (""), hat das Video keine Musik.
 */
export const musik = {
  url: "https://efwcuvxpsliuaryovhwf.supabase.co/storage/v1/object/public/vorlagen/peacockmusic-christmas-calm-642091.mp3",
  lautstaerke: "12%", // leise unter der Stimme. Lauter: z. B. "20%"
  ausblendenSekunden: 3, // am Ende sanft ausblenden
};

/** Pausen rund um jede gesprochene Szene (in Sekunden) */
export const pauseVorSzene = 0.3;
export const pauseNachSzene = 0.6;
