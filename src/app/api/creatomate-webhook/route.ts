/**
 * Creatomate meldet sich hier, sobald ein Video fertig ist (nur online, nicht lokal).
 * Geschützt durch ein geheimes Token in der Adresse (CREATOMATE_WEBHOOK_TOKEN).
 */
import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { holeRender } from "@/lib/creatomate";
import { verarbeiteRenderStatus } from "@/lib/videoauftrag";

function tokenOk(token: string | null) {
  const erwartet = process.env.CREATOMATE_WEBHOOK_TOKEN;
  if (!erwartet || !token) return false;
  const a = Buffer.from(token);
  const b = Buffer.from(erwartet);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  if (!tokenOk(new URL(request.url).searchParams.get("token"))) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const daten = await request.json().catch(() => null);
  const renderId = daten?.id;
  const bestellungId = daten?.metadata;
  if (typeof renderId !== "string" || typeof bestellungId !== "string") {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  // Zur Sicherheit den Stand direkt bei Creatomate abfragen, statt den mitgeschickten Daten blind zu vertrauen
  const render = await holeRender(renderId);
  await verarbeiteRenderStatus(bestellungId, render);
  return NextResponse.json({ ok: true });
}
