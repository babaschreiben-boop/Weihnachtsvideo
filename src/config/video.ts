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
 * Untertitel im Video anzeigen? In Schritt 2 hilfreich, weil es noch keine Stimme gibt.
 * Später kannst du sie ausschalten (false).
 */
export const untertitelAnzeigen = true;
