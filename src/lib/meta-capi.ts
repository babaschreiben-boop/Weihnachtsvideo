/**
 * Meta Conversions API (Meldungen direkt vom Server an Meta).
 *
 * Braucht in Vercel: META_CAPI_TOKEN (Zugangsschlüssel aus dem Meta Events Manager – nur hier auf dem Server!).
 * Optional: META_TEST_EVENT_CODE (zum Testen im Events Manager unter "Ereignisse testen").
 *
 * Datenschutz:
 * - Gesendet wird nur, wenn im Cookie-Hinweis "Alle akzeptieren" gewählt wurde. Diese Entscheidung wird beim
 *   Weiterleiten zu Stripe in der Stripe-Bezahlsitzung vermerkt und beim Kauf wieder ausgelesen.
 * - An Meta gehen nur: Betrag, Währung, ein allgemeiner Produktname, Meta-Cookie-Kennungen (_fbp/_fbc),
 *   IP-Adresse und Browser-Kennung. NIE Name, Alter, Fotos, Wunschzettel oder Botschaften des Kindes,
 *   und auch keine E-Mail-Adresse.
 */
import "server-only";
import type Stripe from "stripe";
import { einwilligungCookie, metaPixelId, metaProdukt } from "@/config/tracking";

const GRAPH_VERSION = process.env.META_GRAPH_VERSION?.trim() || "v24.0";

export function metaCapiEingerichtet() {
  return !!process.env.META_CAPI_TOKEN?.trim();
}

/** Was wir aus der Anfrage des Browsers fürs Tracking brauchen (nur mit Einwilligung) */
export type TrackingDaten = { fbp?: string; fbc?: string; ip?: string; ua?: string };

function cookieWert(request: Request, name: string) {
  const m = (request.headers.get("cookie") ?? "").match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`));
  return m ? decodeURIComponent(m[1]) : undefined;
}

/** Liest Einwilligung + Meta-Kennungen aus der Anfrage. Ohne Einwilligung: null (dann wird nichts gesendet). */
export function trackingAusAnfrage(request: Request): TrackingDaten | null {
  if (cookieWert(request, einwilligungCookie) !== "marketing") return null;
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || undefined;
  return {
    fbp: cookieWert(request, "_fbp"),
    fbc: cookieWert(request, "_fbc"),
    ip,
    ua: request.headers.get("user-agent") ?? undefined,
  };
}

/** Für die Stripe-Bezahlsitzung: Einwilligung + Kennungen merken, damit der Kauf später gemeldet werden darf */
export function trackingAlsMetadaten(t: TrackingDaten | null): Record<string, string> {
  if (!t) return {};
  const m: Record<string, string> = { meta_einwilligung: "1" };
  if (t.fbp) m.meta_fbp = t.fbp.slice(0, 200);
  if (t.fbc) m.meta_fbc = t.fbc.slice(0, 400);
  if (t.ip) m.meta_ip = t.ip.slice(0, 100);
  if (t.ua) m.meta_ua = t.ua.slice(0, 490);
  return m;
}

function trackingAusMetadaten(m: Stripe.Metadata | null | undefined): TrackingDaten | null {
  if (m?.meta_einwilligung !== "1") return null;
  return { fbp: m.meta_fbp || undefined, fbc: m.meta_fbc || undefined, ip: m.meta_ip || undefined, ua: m.meta_ua || undefined };
}

async function sendeAnMeta(ereignis: {
  name: string;
  eventId: string;
  quelleUrl: string;
  t: TrackingDaten;
  daten: Record<string, unknown>;
}) {
  const token = process.env.META_CAPI_TOKEN?.trim();
  if (!token) return;
  const user_data: Record<string, string> = {};
  if (ereignis.t.fbp) user_data.fbp = ereignis.t.fbp;
  if (ereignis.t.fbc) user_data.fbc = ereignis.t.fbc;
  if (ereignis.t.ip) user_data.client_ip_address = ereignis.t.ip;
  if (ereignis.t.ua) user_data.client_user_agent = ereignis.t.ua;
  if (!Object.keys(user_data).length) return;

  const body: Record<string, unknown> = {
    data: [{
      event_name: ereignis.name,
      event_time: Math.floor(Date.now() / 1000),
      event_id: ereignis.eventId,
      action_source: "website",
      event_source_url: ereignis.quelleUrl,
      user_data,
      custom_data: ereignis.daten,
    }],
  };
  const test = process.env.META_TEST_EVENT_CODE?.trim();
  if (test) body.test_event_code = test;

  try {
    const antwort = await fetch(`https://graph.facebook.com/${GRAPH_VERSION}/${metaPixelId}/events?access_token=${encodeURIComponent(token)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    });
    if (!antwort.ok) console.error(`⚠️ Meta Conversions API (${ereignis.name}): HTTP ${antwort.status}`, (await antwort.text()).slice(0, 300));
    else console.log(`📈 Meta Conversions API: ${ereignis.name} gemeldet (${ereignis.eventId})`);
  } catch (e) {
    console.error(`⚠️ Meta Conversions API (${ereignis.name}) nicht erreichbar:`, e instanceof Error ? e.message : e);
  }
}

/** Startseite der Website – wird als Quelle gemeldet (nie die persönliche Videoseite) */
function startseite(seitenUrl: string) {
  return `${seitenUrl.replace(/\/$/, "")}/`;
}

/** Weiterleitung zu Stripe. Gleiche event_id wie im Browser, damit Meta die beiden Meldungen zusammenführt. */
export async function meldeCheckoutStart(o: { bestellungId: string; preisCent: number; seitenUrl: string; t: TrackingDaten | null }) {
  if (!o.t || !metaCapiEingerichtet()) return;
  await sendeAnMeta({
    name: "InitiateCheckout",
    eventId: `checkout_${o.bestellungId}`,
    quelleUrl: startseite(o.seitenUrl),
    t: o.t,
    daten: { ...metaProdukt, num_items: 1, value: o.preisCent / 100, currency: "EUR" },
  });
}

/**
 * Kauf melden. Wird nur aufgerufen, nachdem die Zahlung bei Stripe geprüft wurde UND die Bestellung zum
 * ersten Mal von "wartet_auf_zahlung" auf bezahlt umgestellt wurde – also genau einmal pro Bestellung.
 * Die feste event_id "purchase_<Bestellung>" verhindert zusätzlich Doppelzählungen bei Meta.
 * Betrag und Währung kommen direkt von Stripe (inkl. Rabattcodes).
 */
export async function meldeKauf(bestellungId: string, sitzung: Stripe.Checkout.Session, seitenUrl: string) {
  if (!metaCapiEingerichtet() || sitzung.payment_status !== "paid") return;
  const t = trackingAusMetadaten(sitzung.metadata);
  if (!t || sitzung.amount_total == null || !sitzung.currency) return;
  await sendeAnMeta({
    name: "Purchase",
    eventId: `purchase_${bestellungId}`,
    quelleUrl: startseite(seitenUrl),
    t,
    daten: { ...metaProdukt, num_items: 1, value: sitzung.amount_total / 100, currency: sitzung.currency.toUpperCase() },
  });
}
