import Vorschau from "./Vorschau";
import BestellFormular from "@/components/BestellFormular";
import { euro, geschwisterpreisCent, preisCent, streichpreisCent } from "@/config/preise";
import { stripeEingerichtet } from "@/lib/stripe";
import { supabaseEingerichtet } from "@/lib/supabase";
import { ermittlePreis } from "@/lib/videoauftrag";
import { beispielVideo, fertigIn } from "@/config/website";
import { Symbol } from "@/components/Symbol";

export default async function Startseite({ searchParams }: { searchParams: Promise<{ geschwister?: string }> }) {
  const { geschwister } = await searchParams;

  // Ohne Stripe (lokaler Test) ist das Video kostenlos und es wird kein Preis angezeigt
  let preis: { preisCent: number | null; geschwisterVon: string | null } = { preisCent: null, geschwisterVon: null };
  if (stripeEingerichtet()) {
    preis = geschwister && supabaseEingerichtet() ? await ermittlePreis(geschwister) : { preisCent, geschwisterVon: null };
  }

  return (
    <>
      <header className="held">
        <div className="held-inhalt">
          <p className="kopf-zeile">Post vom Nordpol</p>
          <h1 className="frage">Was, wenn der Weihnachtsmann <em>dein Kind persönlich kennt?</em></h1>
          <Vorschau />
          <p className="kopf-text">Er sagt den Namen deines Kindes, zeigt sein Foto im goldenen Buch und erzählt, worauf du besonders stolz bist.</p>
          <p className="schnell-abzeichen"><Symbol name="uhr" groesse={18} /> Fertig in {fertigIn} – per E-Mail</p>
          {preis.preisCent !== null && (
            <p className="kopf-preis">
              {streichpreisCent && streichpreisCent > preis.preisCent && <s>{euro(streichpreisCent)}</s>}{" "}
              <strong>nur {euro(preis.preisCent)}</strong>
              {preis.geschwisterVon && <span className="preis-geschwister"> Geschwisterpreis</span>}
            </p>
          )}
          {preis.preisCent !== null && !preis.geschwisterVon && (
            <p className="kopf-geschwister">
              <Symbol name="geschenk" groesse={16} /> <span>Jedes Geschwisterkind nur <strong>{euro(geschwisterpreisCent)}</strong></span>
            </p>
          )}
          <div className="held-knoepfe">
            <a className="knopf-haupt held-knopf" href="#bestellen">Jetzt Video gestalten</a>
            {beispielVideo.url && <a className="knopf-hell" href="#beispiel"><Symbol name="abspielen" groesse={16} /> Ganzen Film ansehen (5 Min.)</a>}
          </div>
        </div>
      </header>

      <section className="schritte" aria-label="So funktioniert es">
        <div><Symbol name="stift" groesse={28} /><strong>Formular ausfüllen</strong><small>in etwa 3 Minuten</small></div>
        <div><Symbol name="film" groesse={28} /><strong>Film wird erstellt</strong><small>in {fertigIn}</small></div>
        <div><Symbol name="brief" groesse={28} /><strong>Link per E-Mail</strong><small>anschauen &amp; herunterladen</small></div>
      </section>

      <section id="bestellen" className="bestellen" aria-label="Video bestellen">
        <h2 className="abschnitt-titel">Jetzt den Film für dein Kind gestalten</h2>
        <BestellFormular preisCent={preis.preisCent} geschwisterVon={preis.geschwisterVon} />
        <p className="datenschutz-kurz">
          <Symbol name="schloss" groesse={15} /> Deine Fotos werden nur für dieses Video verwendet und nach 30 Tagen automatisch gelöscht.
        </p>
      </section>

      {beispielVideo.url && (
        <section id="beispiel" className="abschnitt" aria-labelledby="beispiel-titel">
          <h2 id="beispiel-titel" className="abschnitt-titel">So sieht der fertige Film aus</h2>
          <p className="abschnitt-text">Ein Beispiel für {beispielVideo.name}. Dein Film wird genauso – nur mit dem Namen, den Fotos und den Worten für dein Kind.</p>
          <div className="beispiel-video">
            <video src={beispielVideo.url} poster={beispielVideo.vorschaubild} controls preload="none" playsInline />
          </div>
          <p className="zentriert"><a className="knopf-haupt held-knopf" href="#bestellen">Jetzt Video gestalten</a></p>
        </section>
      )}

      <section className="abschnitt" aria-labelledby="fragen-titel">
        <h2 className="abschnitt-titel" id="fragen-titel">Häufige Fragen</h2>
        <div style={{ maxWidth: 640, margin: "0 auto", textAlign: "left", color: "white" }}>
          {[
            ["Wann ist der Film fertig?", `Wir erstellen deinen Film in ${fertigIn}. Sobald er fertig ist, bekommst du den Link per E-Mail.`],
            ["Kann ich den Film speichern?", "Ja. Über den Link in der E-Mail kannst du den Film ansehen und herunterladen."],
            ["Was passiert mit meinen Fotos?", "Wir verwenden deine Fotos nur für deinen Film und löschen sie nach 30 Tagen automatisch."],
          ].map(([frage, antwort]) => (
            <details key={frage} style={{ borderBottom: "1px solid #ffffff40" }}>
              <summary style={{ cursor: "pointer", padding: "16px 0", fontWeight: 600 }}>{frage}</summary>
              <p style={{ margin: "0 0 16px", lineHeight: 1.6 }}>{antwort}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
