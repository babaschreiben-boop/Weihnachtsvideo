/**
 * Stripe meldet sich hier, sobald eine Zahlung eingegangen ist.
 * Die Nachricht wird mit STRIPE_WEBHOOK_SECRET geprüft, damit niemand eine Zahlung vortäuschen kann.
 */
import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { stripe, stripeEingerichtet } from "@/lib/stripe";
import { bestaetigeZahlung } from "@/lib/videoauftrag";

/** Stimme für den ganzen Film erzeugen kann etwas dauern */
export const maxDuration = 300;

export async function POST(request: Request) {
  const geheimnis = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!stripeEingerichtet() || !geheimnis) {
    return NextResponse.json({ meldung: "Stripe-Webhook nicht eingerichtet" }, { status: 503 });
  }

  let ereignis: Stripe.Event;
  try {
    const text = await request.text();
    ereignis = stripe().webhooks.constructEvent(text, request.headers.get("stripe-signature") ?? "", geheimnis);
  } catch (e) {
    console.error("❌ Stripe-Webhook: ungültige Signatur", e instanceof Error ? e.message : e);
    return NextResponse.json({ meldung: "Ungültige Signatur" }, { status: 400 });
  }

  if (ereignis.type === "checkout.session.completed" || ereignis.type === "checkout.session.async_payment_succeeded") {
    const sitzung = ereignis.data.object;
    const id = sitzung.metadata?.bestellung_id;
    if (id && (sitzung.payment_status === "paid" || sitzung.payment_status === "no_payment_required")) {
      await bestaetigeZahlung(id, sitzung.amount_total ?? null, sitzung);
    }
  }
  return NextResponse.json({ erhalten: true });
}
