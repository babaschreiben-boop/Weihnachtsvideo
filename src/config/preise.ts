/**
 * ============================================================
 *  PREISE – hier kannst du alles rund ums Bezahlen einstellen
 * ============================================================
 * Alle Beträge in CENT (12,90 € = 1290).
 */

/** Normaler Preis pro Video */
export const preisCent = 1290;

/**
 * Durchgestrichener "Statt"-Preis. Auf null setzen, um ihn auszublenden.
 * ⚠️ Rechtlich nur zulässig, wenn dieser Preis vorher tatsächlich verlangt wurde.
 */
export const streichpreisCent: number | null = 1990;

/** Preis für jedes weitere Kind (Geschwister), bestellt über den Link nach der ersten Bestellung */
export const geschwisterpreisCent = 990;

/** So lange (in Tagen) nach der ersten Bestellung gilt der Geschwisterpreis */
export const geschwisterTage = 30;

/** Rabattcodes im Bezahlfenster erlauben? Die Codes selbst legst du bei Stripe an. */
export const rabattcodesErlaubt = true;

/** Hinweis für Kleinunternehmer (wird bei Preis und Bestellung angezeigt). Leer lassen ("") zum Ausblenden. */
export const steuerHinweis = "Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.";

/** Betrag hübsch anzeigen: 1290 -> "12,90 €" */
export function euro(cent: number) {
  return (cent / 100).toLocaleString("de-DE", { style: "currency", currency: "EUR" });
}
