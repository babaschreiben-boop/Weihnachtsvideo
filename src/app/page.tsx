import BestellFormular from "@/components/BestellFormular";
import { euro, preisCent, streichpreisCent } from "@/config/preise";
import { stripeEingerichtet } from "@/lib/stripe";
import { supabaseEingerichtet } from "@/lib/supabase";
import { ermittlePreis } from "@/lib/videoauftrag";

export default async function Startseite({ searchParams }: { searchParams: Promise<{ geschwister?: string }> }) {
  const { geschwister } = await searchParams;

  // Ohne Stripe (lokaler Test) ist das Video kostenlos und es wird kein Preis angezeigt
  let preis: { preisCent: number | null; geschwisterVon: string | null } = { preisCent: null, geschwisterVon: null };
  if (stripeEingerichtet()) {
    preis = geschwister && supabaseEingerichtet() ? await ermittlePreis(geschwister) : { preisCent, geschwisterVon: null };
  }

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

      {preis.preisCent !== null && (
        <p className="kopf-preis">
          {streichpreisCent && streichpreisCent > preis.preisCent && <s>{euro(streichpreisCent)}</s>}{" "}
          <strong>nur {euro(preis.preisCent)}</strong>
          {preis.geschwisterVon && <span className="preis-geschwister"> 🎁 Geschwisterpreis</span>}
        </p>
      )}

      <BestellFormular preisCent={preis.preisCent} geschwisterVon={preis.geschwisterVon} />

      <p className="datenschutz-kurz">
        🔒 Deine Fotos werden nur für dieses Video verwendet und nach 30 Tagen automatisch gelöscht.
      </p>
    </>
  );
}
