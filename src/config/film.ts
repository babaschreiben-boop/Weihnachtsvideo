/**
 * ============================================================
 *  DER FILM: „{name} und der Weihnachtsstern“
 * ============================================================
 *
 * Hier steht, in welcher Reihenfolge die Filmszenen laufen, welcher Satz
 * des Weihnachtsmanns zu welcher Szene gehört und wo Fotos und Schrift
 * eingeblendet werden. Die Szenen selbst (Videoclips) wurden einmal mit
 * Higgsfield erzeugt und liegen in Supabase im Speicher "vorlagen/film/".
 * Hochladen: `npm run film-hochladen` (siehe ANLEITUNG.md).
 *
 * Die Texte des Weihnachtsmanns stehen in src/config/optionen.ts.
 */
import type { FotoFeld } from "@/lib/bestellung";
import clipListe from "./film-clips.json";

/** Wie die Szene an die vorige anschließt */
export type Uebergang =
  | "blende" // weiche Überblendung
  | "schwarz" // kurz durch Schwarz (zwischen den Akten)
  | "schnitt" // schneller Schnitt (Witz-Momente)
  | "licht"; // Überblendung mit hellem Lichtblitz (Zauber-Momente)

/** Dauer der Übergänge in Sekunden */
export const uebergangDauer: Record<Uebergang, number> = { blende: 1.0, schwarz: 0.7, schnitt: 0.25, licht: 1.2 };

/**
 * Was eingeblendet wird. Positionen in % des Bildes (Mitte des Elements),
 * gemessen an den fertigen Clips.
 */
export type Einblendung =
  | { art: "titel" } // Filmtitel über dem Dorf
  | { art: "brief-foto" } // Foto des Bestellers am Brief (Polaroid)
  | { art: "buchseite"; sofort?: boolean } // Kinderfoto im ovalen Rahmen + Name + Alter
  | { art: "rahmen-foto" } // Familienfoto im Bilderrahmen auf dem Kaminsims
  | { art: "kugel-foto" } // Zuhause in der leuchtenden Sternenkugel
  | { art: "werkbank-foto" } // Brief/Geschenk-Foto auf der Werkbank (Polaroid)
  | { art: "anhaenger" } // „Für {name}“ auf dem Geschenkanhänger
  | { art: "abspann" }; // „Frohe Weihnachten, {name}!“

export type FilmSzene = {
  nr: keyof typeof clipListe.clips;
  titel: string;
  /** Übergang VON der vorigen Szene in diese (Standard: blende) */
  uebergang?: Uebergang;
  /** Sätze (IDs aus dem Skript), die in dieser Szene beginnen */
  saetze?: string[];
  /**
   * Szene so lange stehen lassen, bis ihr Satz zu Ende gesprochen ist?
   * Dann bleibt das letzte Bild stehen und es wird ganz langsam herangezoomt
   * (Standbilder liegen in film/standbilder/).
   */
  halten?: boolean;
  /**
   * Ab dieser Sekunde der Szene darf der Weihnachtsmann nicht mehr sprechen,
   * weil man dann sein Gesicht von vorne sieht (sonst bewegt sich der Mund nicht).
   * 0 = in der ganzen Szene nicht sprechen.
   */
  sprechfreiAb?: number;
  /** Den Clip erst ab dieser Sekunde zeigen (Anfang abschneiden) */
  clipAb?: number;
  /** Sätze dürfen erst in der nächsten Szene beginnen (statt die Szene mit einem Standbild zu verlängern) */
  saetzeDuerfenWeiterlaufen?: boolean;
  /** Den Clip nur bis zu dieser Sekunde zeigen (Ende abschneiden) */
  clipBis?: number;
  /** Nie in Zeitlupe abspielen (bei Verlängerung bleibt das letzte Bild stehen) */
  keineZeitlupe?: boolean;
  /** Bei "halten": Clip höchstens um diesen Faktor verlangsamen (Standard 2 = halbe Geschwindigkeit) */
  hoechstensDehnen?: number;
  /** Originalton einer anderen Szene verwenden (z. B. damit deren Musik weiterläuft) */
  tonVon?: FilmSzene["nr"];
  /** Diesen Ton erst ab dieser Sekunde abspielen */
  tonAb?: number;
  /**
   * Der Clip spricht selbst (Lippenbewegung): Sein eigener Ton ist die Stimme des
   * Weihnachtsmanns und läuft genau zum Bild. von/bis = Sekunden im Clip, in denen gesprochen wird.
   */
  festeStimme?: { von: number; bis: number };
  /** So viele Sekunden wird die Szene mindestens verlängert (z. B. damit man den Anhänger lesen kann) */
  extraSekunden?: number;
  einblendung?: Einblendung;
  /** Szene nur zeigen, wenn dieses Foto hochgeladen wurde */
  nurMitFoto?: FotoFeld;
  /** Szene nur zeigen, wenn dieses Foto NICHT hochgeladen wurde */
  nurOhneFoto?: FotoFeld;
};

export const film: FilmSzene[] = [
  // ---------- PROLOG: Der Flug zum Nordpol ----------
  { nr: "01", titel: "Sternenhimmel" },
  { nr: "02", titel: "Über das Eismeer" },
  { nr: "03", titel: "Die Eisbären" },
  { nr: "04", titel: "Die Rentierherde" },
  { nr: "05", titel: "Durch die Berge" },
  // Erst das Dorf von weitem mit dem Titel, dann näher heran zu den Wichteln
  { nr: "07", titel: "Filmtitel", saetze: ["es-war-einmal"], einblendung: { art: "titel" } },
  // Clip 06 erst ab Sekunde 3: vorher zoomt er schnell heran und die Wichtel tauchen aus dem Nichts auf
  { nr: "06", titel: "Das Dorf", saetze: ["werkstatt"], clipAb: 2.8 },
  // Erst hier, nach dem Intro, beginnt der Weihnachtsmann zu sprechen
  { nr: "08", titel: "Hinein in die Werkstatt", saetze: ["begruessung"] },
  // Der Weihnachtsmann liest, schaut dann auf und lächelt in die Kamera (dabei spricht er nicht)
  // Er schaut auf und stellt sich vor (dazu kommt noch die Lippenbewegung).
  // Die eigene Musik von Clip 09 ist sehr leise und kurz: stattdessen läuft die Werkstatt-Musik aus Clip 08 weiter
  { nr: "09", titel: "Der Weihnachtsmann", festeStimme: { von: 1.4, bis: 11.6 }, tonVon: "08", tonAb: 3 },

  // ---------- AKT 1: Der Brief ----------
  { nr: "10", titel: "Eulalia im Sturm", uebergang: "schwarz", saetze: ["eule"] },
  { nr: "11", titel: "Das Postfenster" },
  { nr: "12", titel: "Flocke rennt" },
  { nr: "13", titel: "Der Brief kommt an", saetze: ["besteller"] },
  { nr: "14", titel: "Der Brief, von oben", saetze: ["besteller-foto"], halten: true, einblendung: { art: "brief-foto" } },
  { nr: "15", titel: "Das goldene Buch", saetze: ["buch"] },
  { nr: "16", titel: "Die Seite des Kindes", saetze: ["alter"], halten: true, einblendung: { art: "buchseite" } },

  // ---------- AKT 2: Was im Brief steht ----------
  { nr: "17", titel: "Der Weihnachtsmann liest", uebergang: "schwarz", saetze: ["lieblingsbeschaeftigung"] },
  { nr: "18", titel: "Der Plätzchenklau", uebergang: "schnitt" },
  { nr: "19", titel: "Ein Stern im Buch", saetze: ["lob"], halten: true, einblendung: { art: "buchseite", sofort: true } },
  { nr: "20", titel: "Der Kaminsims", saetze: ["familie"], halten: true, einblendung: { art: "rahmen-foto" }, nurMitFoto: "familie" },
  { nr: "21", titel: "Ertappt!", uebergang: "schnitt", saetze: ["bemerkung"] },
  { nr: "22", titel: "Das Lächeln", sprechfreiAb: 0 },

  // ---------- AKT 3: Der Weihnachtsstern erlischt ----------
  { nr: "23", titel: "Alarm!", uebergang: "schwarz", saetze: ["alarm"] },
  { nr: "24a", titel: "Der Stern geht aus", uebergang: "schnitt", saetze: ["stern-aus"] },
  { nr: "24", titel: "Im Stall" },
  { nr: "25", titel: "Ratlos" },
  { nr: "26", titel: "Flockes Idee", saetze: ["idee"] },
  // Nur bis Sekunde 4,8: danach verwandelt die KI im Clip selbst die Form des Sterns.
  // Die Worte an das Kind laufen in Szene 28 weiter, während der Stern aufleuchtet.
  { nr: "27", titel: "Die Worte", saetze: ["nachricht"], clipBis: 4.8, halten: true, hoechstensDehnen: 1.3, saetzeDuerfenWeiterlaufen: true },
  // Mit Lichtblitz: der Stern in Clip 28 sieht etwas anders aus als in Clip 27 – so wirkt es wie Zauberei
  { nr: "28", titel: "Der Stern leuchtet!", uebergang: "licht", saetze: ["stern-an"], halten: true, hoechstensDehnen: 1.3, saetzeDuerfenWeiterlaufen: true },
  { nr: "29", titel: "Der Weg zu dir (mit Hausfoto)", saetze: ["zuhause"], halten: true, hoechstensDehnen: 1.6, einblendung: { art: "kugel-foto" }, nurMitFoto: "zuhause" },
  { nr: "29b", titel: "Der Weg zu dir (ohne Hausfoto)", saetze: ["zuhause"], halten: true, hoechstensDehnen: 1.6, nurOhneFoto: "zuhause" },

  // ---------- AKT 4 und FINALE ----------
  { nr: "30", titel: "Die Werkstatt", uebergang: "schwarz", saetze: ["herzenswunsch"] },
  { nr: "31", titel: "Die Werkbank", saetze: ["brief"], halten: true, einblendung: { art: "werkbank-foto" }, nurMitFoto: "brief" },
  { nr: "32", titel: "Flocke schreibt", halten: true, keineZeitlupe: true, extraSekunden: 3, einblendung: { art: "anhaenger" } },
  { nr: "33", titel: "Funkel darf nach vorn", saetze: ["empfehlung"] },
  { nr: "34", titel: "Abschied am Schlitten", saetze: ["abschied"] },
  { nr: "35", titel: "Abflug" },
  { nr: "36", titel: "Vor dem Mond" },
  { nr: "37", titel: "Abspann", halten: true, extraSekunden: 1, einblendung: { art: "abspann" } },
  { nr: "38", titel: "Flocke im Sack", uebergang: "schwarz" },
];

/* ---------- Clips ---------- */

/** zeitlupe: Clip liegt mit 48 Bildern pro Sekunde vor und darf ruckelfrei bis auf halbe Geschwindigkeit verlangsamt werden */
export type Clip = { datei: string; quelle: string; dauer: number; tonQuelle?: string; zeitlupe?: boolean };

export function clipVon(nr: FilmSzene["nr"]): Clip {
  return clipListe.clips[nr] as Clip;
}

/** Ordner in Supabase (öffentlicher Speicher "vorlagen") */
export const FILM_ORDNER = "film";

/**
 * Internet-Adresse eines Clips oder Standbilds.
 * Normal: aus deinem Supabase-Speicher "vorlagen/film/".
 * Mit FILM_QUELLE=higgsfield (nur zum Testen) direkt von Higgsfield.
 */
export function filmAdresse(datei: string, quelle?: string): string {
  if (process.env.FILM_QUELLE === "higgsfield" && quelle) return quelle.startsWith("https://") ? quelle : clipListe.higgsfieldBasis + quelle;
  const basis = new URL((process.env.SUPABASE_URL ?? "").trim()).origin;
  return `${basis}/storage/v1/object/public/vorlagen/${FILM_ORDNER}/${datei}`;
}

/** Standbild (letztes Bild) einer Szene, z. B. "szene-32-ende.jpg" (für alle Szenen vorhanden) */
export const standbildDatei = (nr: string) => `szene-${nr}-ende.jpg`;

/** Tondatei einer Szene (Originalton, auf gleiche Lautstärke gebracht), z. B. "szene-08-ton.mp3" */
export const tonDatei = (nr: string) => `szene-${nr}-ton.mp3`;

/* ---------- Ton ---------- */

/** Lautstärke des Originaltons der Clips (Musik und Geräusche) */
export const clipLautstaerke = {
  normal: "70%",
  unterStimme: "32%", // leiser, solange der Weihnachtsmann spricht
};

/** Pausen rund um die Sätze (Sekunden) */
export const stimmeVorlauf = 0.6; // nach Szenenbeginn, bevor der Satz startet
export const stimmeAbstand = 0.5; // zwischen zwei Sätzen
export const stimmeNachlauf = 0.8; // nach dem Satz, bevor die nächste Szene überblendet
