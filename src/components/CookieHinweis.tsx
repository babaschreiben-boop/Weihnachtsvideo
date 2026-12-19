"use client";

/**
 * Cookie-Hinweis + Meta-Pixel.
 * - Ohne Entscheidung wird nichts an Meta gesendet und kein Meta-Skript geladen.
 * - "Alle akzeptieren" lädt den Pixel, "Nur notwendige" lässt ihn aus.
 * - Über "Cookie-Einstellungen" in der Fußzeile kann man die Entscheidung jederzeit ändern.
 * - Auf persönlichen Videoseiten (/video/…) und der Danke-Seite läuft der Pixel nie.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { pixelGesperrt } from "@/config/tracking";
import { ladePixel, leseEinwilligung, metaEreignis, speichereEinwilligung, stoppePixel, verwerfeWartende } from "@/lib/meta-pixel";

export default function CookieHinweis() {
  const pfad = usePathname();
  const [offen, setOffen] = useState(false);

  // Beim Start: Entscheidung schon getroffen? Sonst Hinweis zeigen.
  useEffect(() => {
    const wahl = leseEinwilligung();
    if (wahl === "marketing") ladePixel();
    else if (wahl === null && !pixelGesperrt(location.pathname)) setOffen(true);
    const oeffnen = () => setOffen(true);
    window.addEventListener("pvn-einstellungen-oeffnen", oeffnen);
    return () => window.removeEventListener("pvn-einstellungen-oeffnen", oeffnen);
  }, []);

  // Jeder Seitenaufruf (auch Navigation innerhalb der Website) = PageView
  useEffect(() => {
    metaEreignis("PageView");
  }, [pfad]);

  function waehle(marketing: boolean) {
    speichereEinwilligung(marketing ? "marketing" : "notwendig");
    if (marketing) ladePixel();
    else { verwerfeWartende(); stoppePixel(); }
    setOffen(false);
  }

  if (!offen) return null;
  return (
    <div className="cookie-hinweis" role="dialog" aria-modal="false" aria-labelledby="cookie-titel">
      <p id="cookie-titel" className="cookie-titel">Cookies &amp; Werbung</p>
      <p className="cookie-text">
        Wir nutzen den Meta-Pixel (Facebook/Instagram), um zu messen, wie gut unsere Werbung funktioniert –
        nur mit deiner Einwilligung. Angaben und Fotos zu deinem Kind werden dabei <strong>nie</strong> an Meta
        übermittelt. Du kannst deine Wahl jederzeit unten unter „Cookie-Einstellungen“ ändern.{" "}
        <Link href="/datenschutz">Mehr erfahren</Link>
      </p>
      <div className="cookie-knoepfe">
        <button type="button" className="cookie-knopf" onClick={() => waehle(false)}>Nur notwendige</button>
        <button type="button" className="cookie-knopf" onClick={() => waehle(true)}>Alle akzeptieren</button>
      </div>
    </div>
  );
}

/** Link in der Fußzeile, um den Cookie-Hinweis wieder zu öffnen */
export function CookieEinstellungenLink() {
  return (
    <button type="button" className="fusszeile-knopf" onClick={() => window.dispatchEvent(new Event("pvn-einstellungen-oeffnen"))}>
      Cookie-Einstellungen
    </button>
  );
}
