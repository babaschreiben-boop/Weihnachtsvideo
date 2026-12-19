import BestellFormular from "@/components/BestellFormular";
import { euro, geschwisterpreisCent, preisCent, streichpreisCent } from "@/config/preise";
import { stripeEingerichtet } from "@/lib/stripe";
import { supabaseEingerichtet } from "@/lib/supabase";
import { ermittlePreis } from "@/lib/videoauftrag";
import { beispielVideo, fertigIn, figuren, momente } from "@/config/website";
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
          <video className="kurzfilm" controls playsInline preload="none" poster="/film/beispiel-buch.webp" src="/film/kurz.mp4" aria-label="29 Sekunden aus Emmas Weihnachtsfilm" />
          <small>29 Sekunden aus Emmas Film · Mit Ton ansehen</small>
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

      <section className="abschnitt" aria-labelledby="momente-titel">
        <h2 id="momente-titel" className="abschnitt-titel">Das erlebt dein Kind im Film</h2>
        <div className="momente">
          {momente.map((m) => (
            <figure key={m.titel} className="moment">
              <img src={m.bild} alt="" loading="lazy" width={900} height={506} />
              <figcaption><strong>{m.titel}</strong><span>{m.text}</span></figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="abschnitt" aria-labelledby="figuren-titel">
        <h2 id="figuren-titel" className="abschnitt-titel">Die Helden vom Nordpol</h2>
        <p className="abschnitt-text">Diese Freunde begleiten dein Kind durch die Geschichte.</p>
        <div className="figuren">
          {figuren.map((f) => (
            <article key={f.name} className="figur">
              <img src={f.bild} alt={f.name} loading="lazy" width={900} height={506} />
              <h3>{f.name}</h3>
              <p>{f.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="bestellen" className="bestellen" aria-label="Video bestellen">
        <h2 className="abschnitt-titel">Jetzt den Film für dein Kind gestalten</h2>
        <BestellFormular preisCent={preis.preisCent} geschwisterVon={preis.geschwisterVon} />
        <p className="datenschutz-kurz">
          <Symbol name="schloss" groesse={15} /> Deine Fotos werden nur für dieses Video verwendet und nach 30 Tagen automatisch gelöscht.
        </p>
      </section>

    </>
  );
}
