/**
 * ============================================================
 *  STARTSEITE – Beispielvideo und Figuren
 * ============================================================
 */

/**
 * Fertiges Beispielvideo unten auf der Startseite.
 * Solange url leer ist (""), wird der Abschnitt nicht angezeigt.
 * So trägst du es ein:
 *  1. Ein Beispielvideo bestellen (z. B. mit einem Rabattcode) und herunterladen.
 *  2. Als MP4 in Supabase → Storage → "vorlagen" hochladen (höchstens 50 MB).
 *  3. Auf die Datei klicken → "Get URL" → Adresse hier eintragen.
 */
export const beispielVideo = {
  url: "",
  vorschaubild: "/film/dorf.webp",
  name: "Emma", // Name des Kindes im Beispielvideo
};

/** Wie schnell das Video fertig ist (steht oben auf der Seite) */
export const fertigIn = "ca. 10 Minuten";

/** Die Figuren aus dem Film (Bilder liegen in public/film/) */
export const figuren = [
  { name: "Der Weihnachtsmann", bild: "/film/weihnachtsmann.webp", text: "Er erzählt die ganze Geschichte und spricht dein Kind persönlich mit Namen an." },
  { name: "Flocke", bild: "/film/flocke.webp", text: "Der kleinste Wichtel: tollpatschig, aber mit dem größten Herzen am Nordpol. Er hat die rettende Idee." },
  { name: "Eulalia", bild: "/film/eulalia.webp", text: "Die Schneeeule bringt den Brief durch den Sturm und stibitzt heimlich Plätzchen." },
  { name: "Funkel", bild: "/film/funkel.webp", text: "Das junge Rentier darf dieses Jahr zum ersten Mal ganz vorne am Schlitten ziehen." },
];

/** Was im Film Persönliches passiert */
export const momente = [
  { bild: "/film/beispiel-buch.webp", titel: "Im goldenen Buch", text: "Name, Alter und Foto deines Kindes stehen im Buch des Weihnachtsmanns." },
  { bild: "/film/beispiel-stern.webp", titel: "Der Weihnachtsstern leuchtet", text: "Wegen deines Kindes leuchtet der Stern wieder – und zeigt den Weg zu euch nach Hause." },
  { bild: "/film/beispiel-geschenk.webp", titel: "Ein Geschenk mit Namen", text: "Flocke schreibt den Namen deines Kindes auf den Geschenkanhänger." },
];
