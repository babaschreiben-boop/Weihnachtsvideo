/**
 * ============================================================
 *  EINSTELLUNGEN FÜR DAS VIDEO
 * ============================================================
 * Was im Film passiert (Szenen, Sätze, Fotos): src/config/film.ts
 */

/** Bildgröße. Die Filmszenen sind in 1280x720 (HD) erzeugt. */
export const videoBreite = 1280;
export const videoHoehe = 720;

/** Farben im Video */
export const farben = {
  gold: "#e8c45c",
  text: "#ffffff",
};

/**
 * Zusätzliche Hintergrundmusik über den ganzen Film.
 * Normalerweise AUS (url: ""), denn die Filmszenen haben ihre eigene Musik
 * und Geräusche (Originalton). Nur falls du doch eine eigene Musik willst:
 *  1. Lizenzfreie MP3 in Supabase → Storage → "vorlagen" hochladen.
 *  2. Auf die Datei klicken → "Get URL" → Adresse hier eintragen.
 */
export const musik = {
  url: "",
  lautstaerke: "12%",
  ausblendenSekunden: 3,
};
