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
  const betreff = `🎅 Das Video vom Weihnachtsmann für ${vorname} ist fertig!`;

  const text = [
    `Hallo,`,
    ``,
    `die Wichtel haben fleißig gearbeitet: Die persönliche Videobotschaft vom Weihnachtsmann für ${vorname} ist fertig!`,
    ``,
    `Hier kannst du das Video anschauen und herunterladen:`,
    link,
    ``,
    `Bitte lade das Video bis zum ${datum} herunter. Danach werden Video und Fotos aus Datenschutzgründen automatisch gelöscht.`,
    ``,
    `Frohe Weihnachten!`,
    `Der Weihnachtsmann und seine Wichtel`,
  ].join("\n");

  const n = html(vorname);
  const l = html(link);
  const inhalt = `<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Dein Weihnachtsmann-Video</title></head><body style="margin:0;padding:0;background:#0f2a1f;font-family:Georgia,'Times New Roman',serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0f2a1f;padding:32px 12px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fffdf7;border:2px solid #d4af37;border-radius:16px;">
        <tr><td style="padding:32px 28px;text-align:center;color:#2b2420;">
          <div style="font-size:48px;line-height:1;">🎅</div>
          <h1 style="color:#0f2a1f;font-size:26px;margin:16px 0 12px;">Das Video für ${n} ist fertig!</h1>
          <p style="font-size:17px;line-height:1.55;margin:0 0 24px;font-family:Arial,Helvetica,sans-serif;">
            Die Wichtel haben fleißig gearbeitet: Die persönliche Videobotschaft vom Weihnachtsmann wartet auf euch.
          </p>
          <a href="${l}" style="display:inline-block;background:#9b1c24;color:#ffffff;text-decoration:none;font-family:Arial,Helvetica,sans-serif;font-weight:bold;font-size:18px;padding:14px 28px;border-radius:999px;border:2px solid #d4af37;">
            Video ansehen &amp; herunterladen
          </a>
          <p style="font-size:14px;color:#6f655c;line-height:1.5;margin:24px 0 0;font-family:Arial,Helvetica,sans-serif;">
            Bitte lade das Video bis zum <strong>${html(datum)}</strong> herunter.<br>
            Danach werden Video und Fotos aus Datenschutzgründen automatisch gelöscht.
          </p>
          <p style="font-size:12px;color:#9a9087;margin:20px 0 0;font-family:Arial,Helvetica,sans-serif;word-break:break-all;">
            Falls der Knopf nicht funktioniert: ${l}
          </p>
        </td></tr>
      </table>
      <p style="color:#d4af37;font-size:15px;margin:20px 0 0;">Frohe Weihnachten! ✨</p>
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
