/**
 * ============================================================
 *  ECHTES "HO, HO, HO" ALS TONDATEI
 * ============================================================
 * Die KI-Stimme spricht das "Ho, ho, ho" nicht gut, deshalb kann hier
 * eine echte Aufnahme eingetragen werden. Sie wird gespielt:
 *   - ganz am Anfang, vor der Begrüßung
 *   - ganz am Ende, nach dem Abschied
 *
 * So trägst du sie ein:
 *  1. Aufnahme besorgen: selbst einsprechen (Handy-Sprachmemo) oder lizenzfreien
 *     Soundeffekt suchen, z. B. https://pixabay.com/sound-effects/ → Suche "ho ho ho".
 *  2. Als MP3 in Supabase → Storage → "vorlagen" hochladen → "Get URL" → Adresse kopieren.
 *  3. Unten bei url zwischen die Anführungszeichen einfügen.
 *  4. Bei dauer die Länge der Aufnahme in Sekunden eintragen (z. B. 2.5 – mit Punkt, nicht Komma).
 *
 * Solange url leer ist (""), gibt es kein "Ho, ho, ho".
 */
export const hoHoHo = {
  url: "",
  dauer: 2.5,
  lautstaerke: "100%",
  amAnfang: true,
  amEnde: true,
};
