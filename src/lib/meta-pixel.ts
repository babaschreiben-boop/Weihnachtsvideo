/**
 * Meta-Pixel im Browser. Wird erst geladen, wenn im Cookie-Hinweis "Alle akzeptieren" gewählt wurde.
 * Ereignisse, die vorher passieren, werden nur im Browser gemerkt (bis die Seite neu geladen wird) und
 * erst nach der Einwilligung gesendet – bei "Nur notwendige" werden sie verworfen.
 */
"use client";

import { type Einwilligung, einwilligungCookie, einwilligungTage, metaPixelId, pixelGesperrt } from "@/config/tracking";

type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...a: unknown[]) => void; queue: unknown[]; loaded: boolean; version: string; push: Fbq; disablePushState?: boolean;
};
declare global {
  interface Window { fbq?: Fbq; _fbq?: Fbq }
}

const standardEreignisse = new Set(["PageView", "ViewContent", "InitiateCheckout", "Purchase"]);
type Wartend = { name: string; params?: Record<string, unknown>; eventId?: string };
let warteschlange: Wartend[] = [];
let geladen = false;
const schonGesendet = new Set<string>();

export function leseEinwilligung(): Einwilligung | null {
  if (typeof document === "undefined") return null;
  const m = document.cookie.match(new RegExp(`(?:^|; )${einwilligungCookie}=([^;]*)`));
  return m?.[1] === "marketing" || m?.[1] === "notwendig" ? m[1] : null;
}

export function speichereEinwilligung(wert: Einwilligung) {
  const sicher = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${einwilligungCookie}=${wert}; Max-Age=${einwilligungTage * 86400}; Path=/; SameSite=Lax${sicher}`;
  window.dispatchEvent(new CustomEvent("pvn-einwilligung", { detail: wert }));
}

function erlaubt() {
  return typeof window !== "undefined" && leseEinwilligung() === "marketing" && !pixelGesperrt(location.pathname);
}

/** Lädt das Meta-Skript (nur nach Einwilligung). Gibt true zurück, wenn der Pixel bereit ist. */
export function ladePixel() {
  if (!erlaubt()) return false;
  if (geladen) return true;
  geladen = true;
  if (!window.fbq) {
    // Offizieller Lade-Code von Meta (gekürzt): legt fbq als Warteschlange an und lädt fbevents.js
    const f = function (...args: unknown[]) {
      if (f.callMethod) f.callMethod(...args);
      else f.queue.push(args);
    } as Fbq;
    f.push = f; f.loaded = true; f.version = "2.0"; f.queue = [];
    // Seitenwechsel meldet die Website selbst (ohne persönliche Videoseiten) – nicht automatisch
    f.disablePushState = true;
    window.fbq = f; window._fbq = f;
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(s);
  }
  // Keine automatische Konfiguration (kein automatisches Auslesen von Formularen/Knöpfen)
  window.fbq("set", "autoConfig", false, metaPixelId);
  window.fbq("consent", "grant");
  // Init OHNE Nutzerdaten – kein (manueller) erweiterter Datenabgleich
  window.fbq("init", metaPixelId);
  for (const e of warteschlange) sende(e);
  warteschlange = [];
  return true;
}

/** Nach Widerruf: Pixel stoppen und Meta-Cookies dieser Website löschen */
export function stoppePixel() {
  warteschlange = [];
  window.fbq?.("consent", "revoke");
  for (const name of ["_fbp", "_fbc"]) {
    document.cookie = `${name}=; Max-Age=0; Path=/`;
    document.cookie = `${name}=; Max-Age=0; Path=/; Domain=.${location.hostname.replace(/^www\./, "")}`;
  }
}

function sende({ name, params, eventId }: Wartend) {
  const art = standardEreignisse.has(name) ? "track" : "trackCustom";
  window.fbq?.(art, name, params ?? {}, eventId ? { eventID: eventId } : undefined);
}

/**
 * Meldet ein Ereignis an Meta – aber nur mit Einwilligung und nie auf gesperrten Seiten.
 * `einmal`: Schlüssel, damit dasselbe Ereignis pro Seitenaufruf nur einmal gesendet wird.
 */
export function metaEreignis(name: string, params?: Record<string, unknown>, o?: { eventId?: string; einmal?: string }) {
  if (typeof window === "undefined" || pixelGesperrt(location.pathname)) return;
  if (o?.einmal) {
    if (schonGesendet.has(o.einmal)) return;
    schonGesendet.add(o.einmal);
  }
  const e = { name, params, eventId: o?.eventId };
  const wahl = leseEinwilligung();
  if (wahl === "notwendig") return;
  if (wahl === "marketing" && ladePixel()) sende(e);
  else if (warteschlange.length < 30) warteschlange.push(e); // noch keine Entscheidung: merken, bis "Alle akzeptieren" geklickt wird
}

/** "Nur notwendige" gewählt: Gemerktes verwerfen */
export function verwerfeWartende() {
  warteschlange = [];
}

/** Wartet kurz, damit ein Ereignis vor dem Verlassen der Seite (z. B. zu Stripe) noch rausgeht */
export function kurzWarten(ms = 300) {
  return erlaubt() && geladen ? new Promise((r) => setTimeout(r, ms)) : Promise.resolve();
}
