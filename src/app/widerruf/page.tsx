/**
 * ENTWURF der Widerrufsbelehrung (angelehnt an das gesetzliche Muster für digitale Inhalte/Dienstleistungen).
 * Alles in [ECKIGEN KLAMMERN] durch deine Angaben ersetzen und vor dem Start rechtlich prüfen lassen.
 */
export const metadata = { title: "Widerrufsbelehrung – Post vom Nordpol" };

export default function Widerruf() {
  return (
    <article className="karte rechtstext">
      <h1>Widerrufsbelehrung</h1>
      <p className="entwurf">⚠️ Entwurf – bitte deine Angaben eintragen und rechtlich prüfen lassen.</p>

      <h2>Widerrufsrecht</h2>
      <p>
        Du hast das Recht, binnen vierzehn Tagen ohne Angabe von Gründen diesen Vertrag zu widerrufen.
        Die Widerrufsfrist beträgt vierzehn Tage ab dem Tag des Vertragsabschlusses.
      </p>
      <p>
        Um dein Widerrufsrecht auszuüben, musst du uns ([Vor- und Nachname], [Straße Hausnummer], [PLZ Ort],
        E-Mail: [kontakt@post-vom-nordpol.de]) mittels einer eindeutigen Erklärung (z. B. eine E-Mail) über deinen
        Entschluss, diesen Vertrag zu widerrufen, informieren. Du kannst dafür das unten stehende Muster-Widerrufsformular
        verwenden, das jedoch nicht vorgeschrieben ist. Zur Wahrung der Widerrufsfrist reicht es aus, dass du die
        Mitteilung vor Ablauf der Frist absendest.
      </p>

      <h2>Folgen des Widerrufs</h2>
      <p>
        Wenn du diesen Vertrag widerrufst, zahlen wir dir alle Zahlungen, die wir von dir erhalten haben, unverzüglich
        und spätestens binnen vierzehn Tagen ab dem Tag zurück, an dem die Mitteilung über deinen Widerruf bei uns
        eingegangen ist. Für diese Rückzahlung verwenden wir dasselbe Zahlungsmittel, das du bei der ursprünglichen
        Transaktion eingesetzt hast.
      </p>

      <h2>Vorzeitiges Erlöschen des Widerrufsrechts</h2>
      <p>
        Das Widerrufsrecht erlischt, wenn wir mit der Erstellung des Videos begonnen und es vollständig bereitgestellt
        haben, nachdem du bei der Bestellung ausdrücklich zugestimmt hast, dass wir vor Ablauf der Widerrufsfrist mit der
        Ausführung beginnen, und du deine Kenntnis davon bestätigt hast, dass du dadurch dein Widerrufsrecht verlierst.
      </p>

      <h2>Muster-Widerrufsformular</h2>
      <p>(Wenn du den Vertrag widerrufen willst, fülle bitte dieses Formular aus und sende es zurück.)</p>
      <p>
        An [Vor- und Nachname], [Straße Hausnummer], [PLZ Ort], E-Mail: [kontakt@post-vom-nordpol.de]:<br />
        Hiermit widerrufe(n) ich/wir den von mir/uns abgeschlossenen Vertrag über die Erstellung des folgenden Videos:<br />
        Bestellt am: ________ / Name des Kindes: ________<br />
        Name des/der Verbraucher(s): ________<br />
        Anschrift des/der Verbraucher(s): ________<br />
        Datum: ________
      </p>
    </article>
  );
}
