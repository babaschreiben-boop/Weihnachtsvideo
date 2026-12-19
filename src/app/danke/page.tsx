import Link from "next/link";
import { Symbol } from "@/components/Symbol";

export const metadata = { title: "Vielen Dank! – Weihnachtsmann-Video" };

export default async function Danke({ searchParams }: { searchParams: Promise<{ name?: string }> }) {
  const { name } = await searchParams;
  return (
    <section className="karte danke">
      <p className="danke-symbol"><Symbol name="stern" groesse={56} /></p>
      <h1>Vielen Dank, das hat geklappt!</h1>
      <p>
        Die Wichtel machen sich sofort an die Arbeit{name ? ` am Video für ${name}` : ""}. Sobald es fertig ist,
        bekommst du eine E-Mail mit dem Link zum Anschauen und Herunterladen.
      </p>
      <p className="hinweis">Schau zur Sicherheit auch in deinen Spam-Ordner.</p>
      <Link href="/" className="knopf-haupt">Zurück zur Startseite</Link>
    </section>
  );
}
