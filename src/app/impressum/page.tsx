/** Alles in [ECKIGEN KLAMMERN] musst du durch deine echten Angaben ersetzen. */
export const metadata = { title: "Impressum – Weihnachtsmann-Video" };

export default function Impressum() {
  return (
    <article className="karte rechtstext">
      <h1>Impressum</h1>
      <p className="entwurf">⚠️ Platzhalter – bitte mit deinen echten Angaben füllen.</p>
      <h2>Angaben gemäß § 5 DDG</h2>
      <p>
        [Vor- und Nachname / Firma]<br />
        [Straße Hausnummer]<br />
        [PLZ Ort]
      </p>
      <h2>Kontakt</h2>
      <p>E-Mail: [kontakt@deine-domain.de]<br />Telefon: [optional]</p>
      <h2>Umsatzsteuer</h2>
      <p>Gemäß § 19 UStG wird keine Umsatzsteuer berechnet (Kleinunternehmerregelung).</p>
    </article>
  );
}
