/**
 * ENTWURF einer Datenschutzerklärung.
 * Bitte vor dem Start von einem Anwalt oder einem Generator (z. B. eRecht24) prüfen lassen!
 */
export const metadata = { title: "Datenschutz – Weihnachtsmann-Video" };

export default function Datenschutz() {
  return (
    <article className="karte rechtstext">
      <h1>Datenschutzhinweise</h1>

      <h2>1. Verantwortlicher</h2>
      <p>
        Sebastian Tillmans<br />
        Rethelstr. 5<br />
        12435 Berlin<br />
        E-Mail: santatalesvideo@gmail.com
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
        Die Angaben und Fotos zum Kind werden ausschließlich zur Erstellung und Zustellung des Videos verwendet.
        Es findet keine Gesichtserkennung und kein Profiling statt, und sie werden nie zu Werbezwecken
        weitergegeben – auch nicht an Meta (siehe Abschnitt 7). Die Fotos werden nicht zum Training von
        KI-Modellen verwendet.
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
        bzw. von EU-Standardvertragsklauseln.
      </p>

      <h2>6. Deine Rechte</h2>
      <p>
        Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung,
        Datenübertragbarkeit und Widerspruch. Eine erteilte Einwilligung kannst du jederzeit mit Wirkung
        für die Zukunft widerrufen, eine E-Mail an santatalesvideo@gmail.com genügt. Wir löschen dann
        Fotos und Video sofort. Außerdem kannst du dich bei einer Datenschutz-Aufsichtsbehörde beschweren.
      </p>

      <h2>7. Cookies und Meta-Pixel (nur mit deiner Einwilligung)</h2>
      <p>
        Beim ersten Besuch fragen wir dich, ob wir den <strong>Meta-Pixel</strong> und die <strong>Meta
        Conversions API</strong> der Meta Platforms Ireland Ltd. (Merrion Road, Dublin 4, Irland) nutzen dürfen.
        Damit messen wir, wie gut unsere Werbung auf Facebook und Instagram funktioniert, und können Werbung
        gezielter ausspielen. Ohne deine Einwilligung wird das Meta-Skript nicht geladen und auch von unserem
        Server nichts an Meta gesendet.
      </p>
      <p>Mit Einwilligung übermitteln wir an Meta:</p>
      <ul>
        <li>welche Seiten unserer Website du aufrufst (die Startseite – nie die persönlichen Videoseiten),</li>
        <li>Schritte im Bestellablauf: Produkt angesehen, Gestaltung begonnen, Kinderfoto hinzugefügt (nur dass es
          passiert ist, nicht das Foto), Formular vollständig, Weiterleitung zur Bezahlung, erfolgreicher Kauf mit
          Betrag und Währung,</li>
        <li>technische Daten: IP-Adresse, Browser-Kennung und die Meta-Cookies „_fbp“ und „_fbc“.</li>
      </ul>
      <p>
        <strong>Nicht</strong> übermittelt werden: Name, Alter oder Fotos des Kindes, Wunschzettel, Botschaften oder
        andere Inhalte des Videos sowie deine E-Mail-Adresse. Ein automatischer erweiterter Datenabgleich findet nicht statt.
      </p>
      <p>
        Rechtsgrundlage ist deine Einwilligung (Art. 6 Abs. 1 lit. a DSGVO, § 25 Abs. 1 TDDDG). Für die Erhebung und
        Übermittlung sind wir und Meta gemeinsam verantwortlich (Art. 26 DSGVO, Vereinbarung:
        {" "}<a href="https://www.facebook.com/legal/controller_addendum" target="_blank" rel="noopener noreferrer">facebook.com/legal/controller_addendum</a>).
        Die weitere Verarbeitung erfolgt durch Meta in eigener Verantwortung, auch in den USA (EU-US Data Privacy
        Framework). Mehr dazu: <a href="https://www.facebook.com/privacy/policy" target="_blank" rel="noopener noreferrer">facebook.com/privacy/policy</a>.
      </p>
      <p>
        Deine Entscheidung speichern wir im Cookie „pvn_einwilligung“ für 180 Tage. Du kannst sie jederzeit über
        „Cookie-Einstellungen“ unten auf jeder Seite ändern oder widerrufen. Andere Tracking- oder Werbe-Cookies
        verwenden wir nicht.
      </p>
    </article>
  );
}
