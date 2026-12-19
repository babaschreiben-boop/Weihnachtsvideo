/**
 * Einstellungen für das Marketing-Tracking (Meta-Pixel + Conversions API).
 * Diese Datei wird im Browser UND auf dem Server benutzt – hier darf nichts Geheimes stehen.
 * Der geheime Zugangsschlüssel für die Conversions API steht nur in META_CAPI_TOKEN (Vercel).
 */

/** Pixel-ID aus dem Meta Events Manager */
export const metaPixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim() || "3020696128311041";

/** Cookie, in dem die Entscheidung im Cookie-Hinweis gespeichert wird */
export const einwilligungCookie = "pvn_einwilligung";
/** "marketing" = Meta-Pixel erlaubt, "notwendig" = nur notwendige Cookies */
export type Einwilligung = "marketing" | "notwendig";
/** So lange gilt die Entscheidung (Tage) */
export const einwilligungTage = 180;

/**
 * Seiten, auf denen der Pixel NIE läuft: persönliche Videoseiten (Statusseite nach der Zahlung,
 * Film zum Ansehen) und die Danke-Seite (dort kann der Name des Kindes in der Adresse stehen).
 */
export function pixelGesperrt(pfad: string) {
  return /^\/(video|danke)(\/|$)/.test(pfad);
}

/** Produktangaben, die an Meta gehen dürfen – bewusst ohne Name, Alter, Fotos oder Botschaften */
export const metaProdukt = { content_ids: ["weihnachtsfilm"], content_type: "product", content_name: "Persönlicher Weihnachtsfilm" } as const;
