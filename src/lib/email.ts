/**
 * E-Mail-Versand über Resend (https://resend.com).
 * Braucht RESEND_API_KEY. Optional: EMAIL_ABSENDER (z. B. "Weihnachtsmann <post@deine-domain.de>").
 */
import "server-only";
import { Resend } from "resend";

export function emailEingerichtet() {
  return !!process.env.RESEND_API_KEY;
}

/** Ohne eigene Domain darf Resend nur von dieser Testadresse und nur an dich selbst senden. */
const TEST_ABSENDER = "Weihnachtsmann <onboarding@resend.dev>";

function html(text: string) {
  return text.replace(/[&<>"']/g, (z) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[z]!);
}

export async function sendeVideoEmail(an: string, vorname: string, link: string, loeschenAm: string) {
  const datum = new Date(loeschenAm).toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" });
  const betreff = `✨ Der Weihnachtsfilm für ${vorname} ist fertig!`;

  const text = [
    `Hallo,`,
    ``,
    `die Wichtel haben fleißig gearbeitet: Der Weihnachtsfilm für ${vorname} ist fertig!`,
    ``,
    `Hier kannst du den Film anschauen und herunterladen:`,
    link,
    ``,
    `Bitte lade den Film bis zum ${datum} herunter. Danach werden Film und Fotos aus Datenschutzgründen automatisch gelöscht.`,
    ``,
    `Frohe Weihnachten!`,
    `Der Weihnachtsmann und seine Wichtel`,
  ].join("\n");

  const n = html(vorname);
  const l = html(link);
  // Bilder liegen auf der Website (public/email/), deshalb die Adresse aus dem Video-Link nehmen
  const basis = html(new URL(link).origin);
  const schrift = "'Jost','Helvetica Neue',Helvetica,Arial,sans-serif";
  const text2 = "'Manrope','Helvetica Neue',Helvetica,Arial,sans-serif";
  const inhalt = `<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark"><meta name="supported-color-schemes" content="dark">
<title>Dein Weihnachtsfilm ist fertig</title>
<link href="https://fonts.googleapis.com/css2?family=Jost:wght@300;400;500&family=Manrope:wght@400;600&display=swap" rel="stylesheet">
</head><body style="margin:0;padding:0;background:#070f1f;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#070f1f;background-image:linear-gradient(180deg,#0d1b33 0%,#070f1f 100%);padding:28px 12px;">
    <tr><td align="center">
      <p style="margin:0 0 18px;font-family:${schrift};font-size:13px;letter-spacing:4px;text-transform:uppercase;color:#d4af37;">Post vom Nordpol</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#0f1f3b;border:1px solid #8a7330;border-radius:18px;overflow:hidden;">
        <tr><td style="padding:0;line-height:0;">
          <img src="${basis}/email/kopf.jpg" width="560" alt="Das Dorf am Nordpol" style="display:block;width:100%;max-width:560px;height:auto;border:0;">
        </td></tr>
        <tr><td style="padding:30px 30px 34px;text-align:center;">
          <p style="margin:0 0 6px;font-size:26px;line-height:1;color:#f1d98a;">&#10022;</p>
          <h1 style="margin:0 0 14px;font-family:${schrift};font-weight:300;font-size:30px;line-height:1.2;color:#ffffff;">
            Der Film für <span style="color:#f1d98a;font-weight:400;">${n}</span> ist fertig!
          </h1>
          <div style="width:64px;height:2px;background:#d4af37;margin:0 auto 20px;"></div>
          <p style="margin:0 0 28px;font-family:${text2};font-size:16px;line-height:1.6;color:#dfe6f3;">
            Die Wichtel haben fleißig gearbeitet: Der Weihnachtsmann hat seine Botschaft aufgenommen,
            und das goldene Buch ist aufgeschlagen. Jetzt fehlt nur noch ihr.
          </p>
          <a href="${l}" style="display:inline-block;background:#d4af37;background-image:linear-gradient(180deg,#f3dc9d 0%,#d4af37 100%);color:#1a1405;text-decoration:none;font-family:${schrift};font-weight:500;font-size:18px;letter-spacing:.5px;padding:15px 32px;border-radius:999px;">
            Film jetzt ansehen
          </a>
          <p style="margin:28px 0 0;font-family:${text2};font-size:14px;line-height:1.55;color:#aeb8cc;">
            Bitte lade den Film bis zum <strong style="color:#f1d98a;">${html(datum)}</strong> herunter.<br>
            Danach werden Film und Fotos aus Datenschutzgründen automatisch gelöscht.
          </p>
          <p style="margin:22px 0 0;font-family:${text2};font-size:12px;line-height:1.5;color:#7d889e;word-break:break-all;">
            Falls der Knopf nicht funktioniert: <a href="${l}" style="color:#d4af37;">${l}</a>
          </p>
        </td></tr>
      </table>
      <p style="margin:22px 0 4px;font-family:${schrift};font-size:17px;color:#f1d98a;">Frohe Weihnachten!</p>
      <p style="margin:0;font-family:${text2};font-size:13px;color:#7d889e;">Der Weihnachtsmann und seine Wichtel</p>
    </td></tr>
  </table>
</body></html>`;

  const resend = new Resend(process.env.RESEND_API_KEY);
  const { error } = await resend.emails.send({
    from: process.env.EMAIL_ABSENDER || TEST_ABSENDER,
    to: [an],
    subject: betreff,
    html: inhalt,
    text,
  });
  if (error) {
    const hinweis = /verify a domain|testing emails|own email/i.test(error.message)
      ? "\n   Hinweis: Ohne eigene Domain kann Resend nur an die E-Mail-Adresse senden, mit der du dein Resend-Konto angelegt hast."
      : "";
    throw new Error(`E-Mail an ${an} fehlgeschlagen: ${error.message}${hinweis}`);
  }
}
