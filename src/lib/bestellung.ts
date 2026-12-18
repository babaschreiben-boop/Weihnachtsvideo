/**
 * Gemeinsame Logik für Formular (Browser) und Server:
 *  - welche Felder es gibt
 *  - Prüfung der Eingaben
 *  - Zusammenbau des Textes, den der Weihnachtsmann spricht
 */
import {
  type Option,
  abschied,
  alterInWorten,
  alterOptionen,
  alterSatz,
  begruessung,
  vorstellung,
  bemerkungOptionen,
  bestellerOptionen,
  bestellerSatz,
  empfehlungOptionen,
  erzaehlung,
  familienfotoOptionen,
  fotoTexte,
  herzenswunschOptionen,
  lieblingsbeschaeftigungOptionen,
  lobOptionen,
  nachrichtOptionen,
} from "@/config/optionen";

export type FotoFeld = "kind" | "brief" | "besteller" | "familie" | "zuhause";

export const fotoFelder: { feld: FotoFeld; titel: string; hinweis: string; pflicht: boolean }[] = [
  { feld: "kind", titel: "Foto des Kindes", hinweis: "Erscheint im goldenen Buch. Am besten ein gut beleuchtetes Porträt.", pflicht: true },
  { feld: "brief", titel: "Brief, Geschenk oder Überraschung", hinweis: "Zum Beispiel der Wunschzettel oder ein gemaltes Bild. Liegt im Film auf der Werkbank des Weihnachtsmanns.", pflicht: false },
  { feld: "besteller", titel: "Foto von dir (der bestellenden Person)", hinweis: "Der Weihnachtsmann zeigt, von wem der Brief kommt.", pflicht: false },
  { feld: "familie", titel: "Nahestehende Person oder Familie", hinweis: "Zum Beispiel die Familie, Geschwister, Großeltern oder das Haustier. Steht im Film als Bild auf dem Kaminsims.", pflicht: false },
  { feld: "zuhause", titel: "Haus, Wohnung oder Umgebung", hinweis: "Erscheint im leuchtenden Weihnachtsstern: So weiß der Weihnachtsmann, wo er an Heiligabend hin muss.", pflicht: false },
];

export type Angaben = {
  vorname: string;
  aussprache: string;
  alter: number;
  besteller: string;
  lieblingsbeschaeftigung: string;
  lob: string;
  bemerkung: string;
  herzenswunsch: string;
  nachricht: string;
  empfehlung: string;
  familienfoto: string; // wer ist auf dem Familienfoto (nur wenn Foto vorhanden)
  email: string;
  einwilligungFoto: boolean;
  einwilligungAndere: boolean;
  datenschutzGelesen: boolean;
  einwilligungWiderruf: boolean;
};

type Auswahlfeld = {
  key: keyof Angaben;
  label: string;
  optionen: Option[];
};

/** Reihenfolge = Reihenfolge im Formular */
export const auswahlFelder: Auswahlfeld[] = [
  { key: "lieblingsbeschaeftigung", label: "Lieblingsbeschäftigung", optionen: lieblingsbeschaeftigungOptionen },
  { key: "lob", label: "Wofür soll der Weihnachtsmann loben?", optionen: lobOptionen },
  { key: "bemerkung", label: "Was sagt der Weihnachtsmann allgemein über das Kind?", optionen: bemerkungOptionen },
  { key: "herzenswunsch", label: "Herzenswunsch", optionen: herzenswunschOptionen },
  { key: "nachricht", label: "Persönliche Nachricht des Weihnachtsmanns", optionen: nachrichtOptionen },
  { key: "empfehlung", label: "Tipp des Weihnachtsmanns für das neue Jahr", optionen: empfehlungOptionen },
];

const finde = (optionen: Option[], id: string) => optionen.find((o) => o.id === id);

/** Prüft die Angaben. Gibt eine Liste mit Fehlern zurück (leer = alles ok). */
export function pruefeAngaben(a: Partial<Angaben>, fotos: Partial<Record<FotoFeld, boolean>>): Record<string, string> {
  const fehler: Record<string, string> = {};
  const vorname = (a.vorname ?? "").trim();

  if (!vorname) fehler.vorname = "Bitte gib den Vornamen des Kindes ein.";
  else if (vorname.length > 30) fehler.vorname = "Der Vorname ist zu lang (höchstens 30 Zeichen).";
  else if (!/^[\p{L}][\p{L} '\-]*$/u.test(vorname)) fehler.vorname = "Bitte nur Buchstaben, Leerzeichen oder Bindestrich verwenden.";

  if ((a.aussprache ?? "").length > 50) fehler.aussprache = "Höchstens 50 Zeichen.";

  if (!alterOptionen.includes(Number(a.alter) as (typeof alterOptionen)[number])) fehler.alter = "Bitte wähle das Alter aus.";
  if (!finde(bestellerOptionen, a.besteller ?? "")) fehler.besteller = "Bitte auswählen.";

  for (const f of auswahlFelder) {
    if (!finde(f.optionen, String(a[f.key] ?? ""))) fehler[f.key] = "Bitte auswählen.";
  }

  if (!fotos.kind) fehler.foto_kind = "Bitte lade ein Foto des Kindes hoch.";
  if (fotos.familie && !finde(familienfotoOptionen, a.familienfoto ?? "")) {
    fehler.familienfoto = "Bitte wähle aus, wer auf dem Foto zu sehen ist.";
  }

  const email = (a.email ?? "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) fehler.email = "Bitte gib eine gültige E-Mail-Adresse ein.";

  if (!a.einwilligungFoto) fehler.einwilligungFoto = "Ohne diese Einwilligung können wir das Video leider nicht erstellen.";
  const andereFotos = fotos.besteller || fotos.familie;
  if (andereFotos && !a.einwilligungAndere) fehler.einwilligungAndere = "Bitte bestätige das Einverständnis der abgebildeten Personen.";
  if (!a.datenschutzGelesen) fehler.datenschutzGelesen = "Bitte bestätige, dass du AGB, Widerrufsbelehrung und Datenschutzhinweise gelesen hast.";
  if (!a.einwilligungWiderruf) fehler.einwilligungWiderruf = "Bitte bestätige, dass wir sofort mit deinem Video beginnen dürfen.";

  return fehler;
}

/**
 * text       – so wird es angezeigt (Vorschau, Untertitel), mit normal geschriebenem Namen
 * sprechText – das spricht die KI-Stimme; hier steht der Name so, wie er ausgesprochen wird
 */
export type Szene = { id: string; text: string; sprechText: string; foto?: FotoFeld };

/**
 * Baut den Text des Weihnachtsmanns als Liste von Sätzen, in der Reihenfolge des Films.
 * Jeder Satz wird von der KI-Stimme gesprochen und im Film zur passenden Szene
 * abgespielt (welche Szene: src/config/film.ts).
 */
export function baueSkript(a: Partial<Angaben>, fotos: Partial<Record<FotoFeld, boolean>>): Szene[] {
  const name = (a.vorname ?? "").trim() || "…";
  const sprechName = (a.aussprache ?? "").trim() || name;
  const szenen: Szene[] = [];
  const add = (id: string, text: string | undefined, foto?: FotoFeld) => {
    if (text) szenen.push({ id, text: text.replaceAll("{name}", name), sprechText: text.replaceAll("{name}", sprechName), foto });
  };
  const text = (optionen: Option[], id: unknown) => finde(optionen, String(id ?? ""))?.text;

  // Prolog
  add("es-war-einmal", erzaehlung.esWarEinmal);
  add("werkstatt", erzaehlung.werkstatt);
  add("begruessung", begruessung);
  add("vorstellung", vorstellung);
  // Akt 1: Der Brief
  add("eule", erzaehlung.eule);
  const besteller = finde(bestellerOptionen, a.besteller ?? "");
  if (besteller) add("besteller", bestellerSatz.replace("{besteller}", besteller.text));
  if (fotos.besteller) add("besteller-foto", fotoTexte.besteller, "besteller");
  add("buch", erzaehlung.buch);
  if (a.alter) add("alter", alterSatz.replace("{alter}", alterInWorten(Number(a.alter))), "kind");
  // Akt 2: Was im Brief steht
  add("lieblingsbeschaeftigung", text(lieblingsbeschaeftigungOptionen, a.lieblingsbeschaeftigung));
  const lob = text(lobOptionen, a.lob);
  if (lob) add("lob", `${lob} ${erzaehlung.sternGold}`);
  if (fotos.familie) add("familie", text(familienfotoOptionen, a.familienfoto), "familie");
  add("bemerkung", text(bemerkungOptionen, a.bemerkung));
  // Akt 3: Der Weihnachtsstern
  add("alarm", erzaehlung.alarm);
  add("stern-aus", erzaehlung.sternAus);
  add("idee", erzaehlung.idee);
  add("nachricht", text(nachrichtOptionen, a.nachricht));
  add("stern-an", erzaehlung.sternAn);
  if (fotos.zuhause) add("zuhause", fotoTexte.zuhause, "zuhause");
  else add("zuhause", fotoTexte.zuhauseOhneFoto);
  // Akt 4 und Finale
  add("herzenswunsch", text(herzenswunschOptionen, a.herzenswunsch));
  if (fotos.brief) add("brief", fotoTexte.brief, "brief");
  add("empfehlung", text(empfehlungOptionen, a.empfehlung));
  add("abschied", abschied);

  return szenen;
}
