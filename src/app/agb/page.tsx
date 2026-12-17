/**
 * ENTWURF der Allgemeinen Geschäftsbedingungen.
 * Alles in [ECKIGEN KLAMMERN] durch deine Angaben ersetzen und vor dem Start rechtlich prüfen lassen.
 */
import Link from "next/link";
import { euro, geschwisterTage, geschwisterpreisCent, preisCent, steuerHinweis } from "@/config/preise";

export const metadata = { title: "AGB – Post vom Nordpol" };

export default function Agb() {
  return (
    <article className="karte rechtstext">
      <h1>Allgemeine Geschäftsbedingungen</h1>
      <p className="entwurf">⚠️ Entwurf – bitte deine Angaben eintragen und rechtlich prüfen lassen.</p>

      <h2>1. Anbieter und Geltungsbereich</h2>
      <p>
        Diese AGB gelten für alle Bestellungen über post-vom-nordpol.de. Anbieter ist [Vor- und Nachname],
        [Straße Hausnummer], [PLZ Ort], E-Mail: [kontakt@post-vom-nordpol.de] (siehe <Link href="/impressum">Impressum</Link>).
      </p>

      <h2>2. Leistung</h2>
      <p>
        Wir erstellen anhand deiner Angaben und Fotos ein persönliches Video, in dem der Weihnachtsmann dein Kind
        beim Namen anspricht. Die Stimme wird mithilfe künstlicher Intelligenz erzeugt. Das Video wird automatisch
        erstellt und dir als Link zum Anschauen und Herunterladen bereitgestellt (auf der Bestellbestätigungsseite und per E-Mail).
        Der Link ist 30 Tage gültig; danach werden Video, Fotos und Angaben gelöscht.
      </p>

      <h2>3. Vertragsschluss</h2>
      <p>
        Mit dem Klick auf „Zahlungspflichtig bestellen“ gibst du ein verbindliches Angebot ab. Der Vertrag kommt zustande,
        sobald die Zahlung erfolgreich abgeschlossen ist. Vertragssprache ist Deutsch.
      </p>

      <h2>4. Preise und Bezahlung</h2>
      <p>
        Ein Video kostet {euro(preisCent)}. Für jedes weitere Video für Geschwister, das innerhalb von {geschwisterTage} Tagen
        über den Link auf der Videoseite bestellt wird, gilt der Geschwisterpreis von {euro(geschwisterpreisCent)}.
        Rabattcodes können im Bezahlschritt eingegeben werden; sie sind nicht miteinander kombinierbar.
        {" "}{steuerHinweis} Die Bezahlung erfolgt im Voraus über den Zahlungsdienstleister Stripe.
      </p>

      <h2>5. Lieferung</h2>
      <p>
        Das Video wird in der Regel innerhalb weniger Minuten nach der Zahlung erstellt. Bei technischen Störungen
        kann es länger dauern; wir informieren dich dann per E-Mail.
      </p>

      <h2>6. Deine Angaben und Fotos</h2>
      <p>
        Du versicherst, dass du berechtigt bist, die hochgeladenen Fotos und Angaben zu verwenden, und dass abgebildete
        Personen einverstanden sind. Inhalte, die gegen Gesetze verstoßen, sind nicht erlaubt.
      </p>

      <h2>7. Widerrufsrecht</h2>
      <p>
        Verbrauchern steht ein Widerrufsrecht zu. Einzelheiten findest du in der <Link href="/widerruf">Widerrufsbelehrung</Link>.
      </p>

      <h2>8. Gewährleistung</h2>
      <p>
        Es gelten die gesetzlichen Rechte. Ist das Video fehlerhaft (z. B. falscher Name, technischer Fehler),
        melde dich bitte per E-Mail – wir erstellen es kostenlos neu.
      </p>

      <h2>9. Streitbeilegung</h2>
      <p>
        Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer
        Verbraucherschlichtungsstelle teilzunehmen.
      </p>
    </article>
  );
}
