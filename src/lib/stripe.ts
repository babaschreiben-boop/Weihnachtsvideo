/**
 * Verbindung zu Stripe (Bezahlung).
 * Braucht STRIPE_SECRET_KEY (Testmodus: beginnt mit sk_test_) und online zusätzlich STRIPE_WEBHOOK_SECRET.
 */
import "server-only";
import Stripe from "stripe";
import { rabattcodesErlaubt } from "@/config/preise";

let client: Stripe | null = null;

export function stripeEingerichtet() {
  return !!process.env.STRIPE_SECRET_KEY;
}

export function stripe(): Stripe {
  if (!stripeEingerichtet()) throw new Error("Stripe ist nicht eingerichtet (STRIPE_SECRET_KEY fehlt).");
  client ??= new Stripe(process.env.STRIPE_SECRET_KEY!.trim());
  return client;
}

/** Erstellt die Bezahlseite bei Stripe und gibt deren Adresse zurück. */
export async function erstelleBezahlseite(o: {
  bestellungId: string;
  vorname: string;
  email: string;
  preisCent: number;
  geschwister: boolean;
  seitenUrl: string;
  /** Nur mit Einwilligung: Vermerk + Meta-Kennungen für die spätere Kauf-Meldung (siehe meta-capi.ts) */
  tracking?: Record<string, string>;
}) {
  const sitzung = await stripe().checkout.sessions.create({
    mode: "payment",
    locale: "de",
    customer_email: o.email,
    client_reference_id: o.bestellungId,
    metadata: { ...o.tracking, bestellung_id: o.bestellungId },
    payment_intent_data: { metadata: { bestellung_id: o.bestellungId } },
    allow_promotion_codes: rabattcodesErlaubt,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "eur",
          unit_amount: o.preisCent,
          product_data: {
            name: `Persönliches Weihnachtsmann-Video für ${o.vorname}`,
            description: o.geschwister ? "Geschwisterpreis" : "Videobotschaft vom Weihnachtsmann mit Namen, Fotos und persönlicher Botschaft",
          },
        },
      },
    ],
    success_url: `${o.seitenUrl}/video/${o.bestellungId}`,
    cancel_url: `${o.seitenUrl}/video/${o.bestellungId}?abgebrochen=1`,
  });
  if (!sitzung.url) throw new Error("Stripe hat keine Bezahlseite geliefert.");
  return { url: sitzung.url, sitzungId: sitzung.id };
}

/** Prüft bei Stripe, ob eine Bezahlseite erfolgreich bezahlt wurde. */
export async function istBezahlt(sitzungId: string) {
  const s = await stripe().checkout.sessions.retrieve(sitzungId);
  return { bezahlt: s.payment_status === "paid" || s.payment_status === "no_payment_required", betragCent: s.amount_total ?? null, sitzung: s };
}
