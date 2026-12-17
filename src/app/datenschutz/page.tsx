/**
 * ENTWURF einer Datenschutzerklärung.
 * Alles in [ECKIGEN KLAMMERN] musst du ersetzen.
 * Bitte vor dem Start von einem Anwalt oder einem Generator (z. B. eRecht24) prüfen lassen!
 */
export const metadata = { title: "Datenschutz – Weihnachtsmann-Video" };

export default function Datenschutz() {
  return (
    <article className="karte rechtstext">
      <h1>Datenschutzhinweise</h1>
      <p className="entwurf">⚠️ Entwurf – vor Veröffentlichung rechtlich prüfen lassen.</p>

      <h2>1. Verantwortlicher</h2>
      <p>
        [Vor- und Nachname / Firma]<br />
        [Straße Hausnummer]<br />
        [PLZ Ort]<br />
        E-Mail: [kontakt@deine-domain.de]
      </p>

      <h2>2. Welche Daten wir verarbeiten und wofür</h2>
      <p>Um das persönliche Weihnachtsmann-Video zu erstellen, verarbeiten wir:</p>
      <ul>
        <li>Vorname, Alter und die im Formular ausgewählten Angaben zum Kind,</li>
        <li>das Foto des Kindes sowie freiwillig hochgeladene weitere Fotos,</li>
        <li>deine E-Mail-Adresse, um dir den Link zum Video zu schicken,</li>
        <li>bei Bezahlung: Zahlungsdaten, die direkt vom Zahlungsdienstleister Stripe verarbeitet werden.</li>
      </ul>
      <p>
        Die Daten werden ausschließlich zur Erstellung und Zustellung des Videos verwendet. Es findet keine
        Gesichtserkennung, kein Profiling und keine Weitergabe zu Werbezwecken statt. Die Fotos werden
        nicht zum Training von KI-Modellen verwendet.
      </p>

      <h2>3. Rechtsgrundlagen</h2>
      <ul>
        <li>Erfüllung des Vertrags (Art. 6 Abs. 1 lit. b DSGVO) für die Erstellung und Zustellung des Videos,</li>
        <li>deine Einwilligung (Art. 6 Abs. 1 lit. a DSGVO) für die Verarbeitung der Fotos und Angaben zum Kind,
          die du als sorgeberechtigte Person erteilst,</li>
        <li>gesetzliche Aufbewahrungspflichten (Art. 6 Abs. 1 lit. c DSGVO) für Rechnungsdaten.</li>
      </ul>

      <h2>4. Speicherdauer – automatische Löschung nach 30 Tagen</h2>
      <p>
        Fotos, Angaben zum Kind und das fertige Video werden <strong>30 Tage nach der Bestellung automatisch
        gelöscht</strong>. Die gesprochenen Sprachaufnahmen löschen wir bereits, sobald das Video fertig ist. Wird eine Bestellung nicht bezahlt, löschen wir alle Angaben und Fotos nach 24 Stunden.
        Bitte lade das Video innerhalb der 30 Tage herunter. Zahlungsbelege (Name, E-Mail, Betrag) liegen bei Stripe und werden dort so lange aufbewahrt, wie es
        gesetzlich vorgeschrieben ist (in der Regel 10 Jahre).
      </p>

      <h2>5. Dienstleister (Auftragsverarbeiter)</h2>
      <p>Für die Erstellung des Videos setzen wir folgende Dienstleister ein. Mit allen besteht ein Vertrag zur Auftragsverarbeitung:</p>
      <ul>
        <li><strong>Vercel Inc.</strong> (USA) – Hosting der Website</li>
        <li><strong>Supabase</strong> – Speicherung der Bestellungen und Fotos auf Servern in der EU (Frankfurt)</li>
        <li><strong>Creatomate</strong> – Zusammenschnitt des Videos</li>
        <li><strong>ElevenLabs</strong> – Erzeugung der Weihnachtsmann-Stimme (nur der Text, keine Fotos)</li>
        <li><strong>Resend</strong> – Versand der E-Mail mit dem Video-Link</li>
        <li><strong>Stripe</strong> – Abwicklung der Bezahlung</li>
      </ul>
      <p>
        Soweit Daten in die USA übermittelt werden, erfolgt dies auf Grundlage des EU-US Data Privacy Framework
        bzw. von EU-Standardvertragsklauseln. [Bitte für jeden Dienst prüfen und ergänzen.]
      </p>

      <h2>6. Deine Rechte</h2>
      <p>
        Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung,
        Datenübertragbarkeit und Widerspruch. Eine erteilte Einwilligung kannst du jederzeit mit Wirkung
        für die Zukunft widerrufen, eine E-Mail an [kontakt@deine-domain.de] genügt. Wir löschen dann
        Fotos und Video sofort. Außerdem kannst du dich bei einer Datenschutz-Aufsichtsbehörde beschweren.
      </p>

      <h2>7. Cookies</h2>
      <p>Diese Website verwendet keine Tracking- oder Werbe-Cookies.</p>
    </article>
  );
}
