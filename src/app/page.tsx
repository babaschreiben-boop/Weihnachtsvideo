import BestellFormular from "@/components/BestellFormular";

export default function Startseite() {
  return (
    <>
      <header className="kopf">
        <p className="kopf-zeile">✨ Direkt vom Nordpol ✨</p>
        <h1>Eine persönliche Videobotschaft vom Weihnachtsmann</h1>
        <p className="kopf-text">
          Der Weihnachtsmann spricht dein Kind beim Namen an, lobt es für das, was es dieses Jahr
          geschafft hat, und zeigt sein Foto in seinem goldenen Buch.
        </p>
      </header>

      <section className="schritte" aria-label="So funktioniert es">
        <div><span>📝</span><strong>Formular ausfüllen</strong><small>in etwa 3 Minuten</small></div>
        <div><span>🎬</span><strong>Video wird erstellt</strong><small>ganz automatisch</small></div>
        <div><span>💌</span><strong>Link per E-Mail</strong><small>anschauen &amp; herunterladen</small></div>
      </section>

      <BestellFormular />

      <p className="datenschutz-kurz">
        🔒 Deine Fotos werden nur für dieses Video verwendet und nach 30 Tagen automatisch gelöscht.
      </p>
    </>
  );
}
