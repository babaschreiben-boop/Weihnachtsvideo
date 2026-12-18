/**
 * ============================================================
 *  HIER KANNST DU ALLE AUSWAHL-TEXTE SELBST ÄNDERN
 * ============================================================
 *
 * Jede Auswahl hat drei Teile:
 *   id      – ein interner Name, nur Kleinbuchstaben, keine Leerzeichen.
 *             Bitte NICHT mehr ändern, sobald echte Bestellungen laufen.
 *   label   – das sehen die Eltern im Auswahlmenü.
 *   text    – das sagt der Weihnachtsmann im Video.
 *             {name} wird automatisch durch den Vornamen des Kindes ersetzt.
 *
 * Tipps:
 *  - Alle Texte sprechen das Kind mit "du" an. So muss man nicht wissen,
 *    ob es ein Junge oder ein Mädchen ist.
 *  - Neue Auswahl hinzufügen: eine Zeile kopieren, id/label/text anpassen.
 *  - Achte auf die Anführungszeichen "..." und das Komma am Zeilenende.
 */

export type Option = { id: string; label: string; text: string };

/* ---------- Feste Texte (immer im Video) ---------- */

/*
 * Der Film erzählt die Geschichte „{name} und der Weihnachtsstern“.
 * Die Erzählsätze unten gehören fest zu bestimmten Filmszenen (siehe
 * src/config/film.ts). Du kannst sie umformulieren, sie sollten aber
 * ungefähr gleich lang bleiben, damit sie zu den Bildern passen.
 */

/* Das "Ho, ho, ho" kommt als echte Tondatei, siehe src/config/toene.ts */
export const erzaehlung = {
  esWarEinmal: "Es war einmal, ganz weit oben im Norden, dort, wo der Schnee niemals schmilzt.",
  werkstatt: "Dort steht meine Werkstatt. Und hier wohne ich.",
  eule: "Vor ein paar Tagen, in einer stürmischen Nacht, flog eine Schneeeule zu mir. Sie hatte einen Brief dabei.",
  buch: "Dann habe ich mein goldenes Buch aufgeschlagen. Darin steht jedes Kind auf der ganzen Welt.",
  sternGold: "Dafür bekommst du einen goldenen Stern in mein Buch.",
  alarm: "Doch hör nur, wie es weiterging: Plötzlich läuteten alle Glocken am Nordpol!",
  sternAus: "Der Weihnachtsstern an meinem Schlitten war erloschen! Ohne ihn finde ich an Heiligabend kein einziges Kind.",
  idee: "Da zupfte mich Flocke am Mantel. Und mir fiel es wieder ein: Der Stern leuchtet nur, wenn er etwas Wunderbares hört. Über ein ganz besonderes Kind.",
  sternAn: "Und schau nur! Er leuchtete so hell wie noch nie. Wegen dir, {name}!",
};

/** Kurze Begrüßung beim Flug durchs Werkstattfenster */
export const begruessung = "Hallo {name}!";

/**
 * Danach sieht man den Weihnachtsmann im Sessel, er schaut in die Kamera und sagt diesen Satz.
 * Dieser Satz ist fest im Clip 09 eingebaut (Aufnahme mit Lippenbewegung, erstellt mit
 * scripts/satz-aufnehmen.mjs) und wird NICHT pro Bestellung neu gesprochen.
 * Wer ihn ändert, muss die Aufnahme und die Lippenbewegung neu machen.
 */
export const vorstellung =
  "Hier spricht der Weihnachtsmann, direkt vom Nordpol. Heute erzähle ich dir eine ganz besondere Geschichte. Denn sie handelt von dir.";

/** {alter} wird durch das Alter in Worten ersetzt, z. B. "fünf Jahre". */
export const alterSatz = "Und da bist du ja, {name}! Du bist jetzt schon {alter} alt. Wie schnell die Zeit vergeht!";

/** {besteller} wird durch den Text der Auswahl "Wer bestellt das Video?" ersetzt. */
export const bestellerSatz = "Und stell dir vor: Es war ein Brief {besteller}.";

export const abschied =
  "So, {name}, jetzt muss ich los, die Wichtel warten schon. Ich wünsche dir und deiner Familie ein wunderschönes Weihnachtsfest!";

/* ---------- Alter ---------- */

export const alterOptionen = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;

const zahlWorte = [
  "", "ein", "zwei", "drei", "vier", "fünf", "sechs",
  "sieben", "acht", "neun", "zehn", "elf", "zwölf",
];

export function alterInWorten(alter: number): string {
  if (alter === 1) return "ein Jahr";
  return `${zahlWorte[alter] ?? alter} Jahre`;
}

/* ---------- Wer bestellt das Video? ---------- */
/* Der text wird in den Satz "Es war ein Brief ___." eingesetzt. */

export const bestellerOptionen: Option[] = [
  { id: "mama", label: "Mama", text: "von deiner Mama" },
  { id: "papa", label: "Papa", text: "von deinem Papa" },
  { id: "eltern", label: "Mama und Papa", text: "von deiner Mama und deinem Papa" },
  { id: "oma", label: "Oma", text: "von deiner Oma" },
  { id: "opa", label: "Opa", text: "von deinem Opa" },
  { id: "grosseltern", label: "Oma und Opa", text: "von deiner Oma und deinem Opa" },
  { id: "tante", label: "Tante", text: "von deiner Tante" },
  { id: "onkel", label: "Onkel", text: "von deinem Onkel" },
  { id: "patentante", label: "Patentante", text: "von deiner Patentante" },
  { id: "patenonkel", label: "Patenonkel", text: "von deinem Patenonkel" },
  { id: "andere", label: "Jemand anderes", text: "von jemandem, der dich ganz doll lieb hat" },
];

/* ---------- Lieblingsbeschäftigung ---------- */

export const lieblingsbeschaeftigungOptionen: Option[] = [
  { id: "malen", label: "Malen", text: "Darin steht, dass du ganz wunderbar malen kannst. Meine Wichtel bewundern deine Bilder!" },
  { id: "basteln", label: "Basteln", text: "Darin steht, dass du ganz wunderbar basteln kannst. Meine Wichtel bewundern deine Kunstwerke!" },
  { id: "lego", label: "Bauen mit Bausteinen", text: "Darin steht, dass du die tollsten Sachen mit Bausteinen baust. Vielleicht kannst du meinen Wichteln mal etwas zeigen?" },
  { id: "fussball", label: "Fußball spielen", text: "Darin steht, dass du so gerne Fußball spielst. Sogar meine Rentiere haben schon von deinen Toren gehört!" },
  { id: "lesen", label: "Bücher lesen und vorlesen lassen", text: "Darin steht, dass du Bücher und Geschichten über alles liebst. Das freut mich sehr, ich lese nämlich auch so gern." },
  { id: "draussen", label: "Draußen spielen und toben", text: "Darin steht, dass du am liebsten draußen spielst und tobst. Frische Luft ist das Beste, das sagen meine Rentiere auch." },
  { id: "tiere", label: "Tiere", text: "Darin steht, dass du Tiere ganz besonders lieb hast. Meine Rentiere lassen dich herzlich grüßen!" },
  { id: "musik", label: "Musik machen", text: "Darin steht, dass du so gerne Musik machst. Hier am Nordpol spielen die Wichtel auch jeden Abend Musik." },
  { id: "singen", label: "Singen", text: "Darin steht, dass du so gerne singst. Hier am Nordpol singen die Wichtel auch jeden Abend." },
  { id: "tanzen", label: "Tanzen", text: "Darin steht, dass du so gerne tanzt. Hier am Nordpol tanzen die Wichtel auch jeden Abend." },
  { id: "puppen", label: "Mit Puppen spielen", text: "Darin steht, dass du dir die schönsten Geschichten mit deinen Puppen ausdenkst. So viel Fantasie!" },
  { id: "rollenspiel", label: "Mit Spielfiguren spielen", text: "Darin steht, dass du dir die schönsten Geschichten mit deinen Spielfiguren ausdenkst. So viel Fantasie!" },
  { id: "fahrrad", label: "Fahrrad fahren", text: "Darin steht, dass du schon richtig gut Fahrrad fährst. Fast so schnell wie mein Schlitten!" },
  { id: "roller", label: "Roller fahren", text: "Darin steht, dass du schon richtig gut Roller fährst. Fast so schnell wie mein Schlitten!" },
  { id: "laufrad", label: "Laufrad fahren", text: "Darin steht, dass du schon richtig gut Laufrad fährst. Fast so schnell wie mein Schlitten!" },
  { id: "backen", label: "Backen", text: "Darin steht, dass du so gerne in der Küche hilfst und backst. Vielleicht backst du mir ja ein paar Plätzchen?" },
  { id: "kochen", label: "Kochen", text: "Darin steht, dass du so gerne in der Küche hilfst und kochst. Meine Wichtel würden so gern mal mit dir kochen!" },
];

/* ---------- Lob ---------- */

export const lobOptionen: Option[] = [
  { id: "aufraeumen", label: "Räumt schön auf", text: "Ich habe gehört, dass du dein Zimmer schön aufräumst. Das finde ich ganz große Klasse!" },
  { id: "bruder", label: "Hilft dem Bruder", text: "Ich habe gehört, dass du deinem Bruder so lieb hilfst. Darauf bin ich sehr stolz." },
  { id: "schwester", label: "Hilft der Schwester", text: "Ich habe gehört, dass du deiner Schwester so lieb hilfst. Darauf bin ich sehr stolz." },
  { id: "geschwister", label: "Hilft den Geschwistern", text: "Ich habe gehört, dass du deinen Geschwistern so lieb hilfst. Darauf bin ich sehr stolz." },
  { id: "zahnarzt", label: "War mutig beim Zahnarzt", text: "Ich habe gehört, dass du beim Zahnarzt ganz besonders mutig warst. Alle Achtung!" },
  { id: "teilen", label: "Teilt gerne", text: "Ich habe gehört, dass du gerne mit anderen teilst. Das ist etwas ganz Wertvolles." },
  { id: "helfen", label: "Hilft im Haushalt", text: "Ich habe gehört, dass du zu Hause fleißig mithilfst. So ein toller Helfer ist Gold wert!" },
  { id: "kita", label: "Gibt sich in der Kita viel Mühe", text: "Ich habe gehört, dass du dir in der Kita ganz viel Mühe gibst. Weiter so!" },
  { id: "schule", label: "Gibt sich in der Schule viel Mühe", text: "Ich habe gehört, dass du dir in der Schule ganz viel Mühe gibst. Weiter so!" },
  { id: "freundlich", label: "Ist freundlich zu anderen", text: "Ich habe gehört, dass du immer freundlich und lieb zu anderen bist. Das macht die Welt ein bisschen schöner." },
  { id: "zaehne", label: "Putzt fleißig die Zähne", text: "Ich habe gehört, dass du jeden Tag fleißig deine Zähne putzt. Da strahlt ja dein Lächeln bis zum Nordpol!" },
  { id: "schlafen", label: "Geht gut ins Bett", text: "Ich habe gehört, dass du abends ganz brav ins Bett gehst. Das ist prima, denn im Schlaf wächst man." },
  { id: "neues", label: "Hat etwas Neues gelernt", text: "Ich habe gehört, dass du in diesem Jahr etwas ganz Neues gelernt hast. Ich bin so stolz auf dich!" },
];

/* ---------- Allgemeine Bemerkung über das Kind ---------- */

export const bemerkungOptionen: Option[] = [
  { id: "sonnenschein", label: "Ist ein echter Sonnenschein", text: "Weißt du was, {name}? Du bist ein echter kleiner Sonnenschein." },
  { id: "gross", label: "Ist richtig groß geworden", text: "Weißt du was, {name}? Du bist in diesem Jahr richtig groß geworden." },
  { id: "lachen", label: "Hat ein wunderbares Lachen", text: "Weißt du was, {name}? Dein Lachen ist so ansteckend, das hört man bis zum Nordpol." },
  { id: "neugierig", label: "Ist neugierig und klug", text: "Weißt du was, {name}? Du bist so neugierig und klug, du stellst die besten Fragen." },
  { id: "herz", label: "Hat ein großes Herz", text: "Weißt du was, {name}? Du hast ein ganz großes Herz." },
  { id: "mutig", label: "Ist mutig", text: "Weißt du was, {name}? Du bist ganz schön mutig geworden." },
  { id: "witzig", label: "Bringt alle zum Lachen", text: "Weißt du was, {name}? Du bringst alle zum Lachen, sogar meine Wichtel." },
];

/* ---------- Herzenswunsch ---------- */

export const herzenswunschOptionen: Option[] = [
  { id: "ueberraschung", label: "Keine Angabe (Überraschung)", text: "Was unter dem Baum liegt, verrate ich dir natürlich noch nicht. Das bleibt eine Überraschung!" },
  { id: "kuscheltier", label: "Ein Kuscheltier", text: "Ich weiß auch, dass du dir ein Kuscheltier wünschst. Meine Wichtel geben sich ganz viel Mühe." },
  { id: "fahrrad", label: "Ein Fahrrad", text: "Ich weiß auch, dass du dir ein Fahrrad wünschst. Mal sehen, ob das auf meinen Schlitten passt!" },
  { id: "roller", label: "Ein Roller", text: "Ich weiß auch, dass du dir einen Roller wünschst. Mal sehen, ob der auf meinen Schlitten passt!" },
  { id: "laufrad", label: "Ein Laufrad", text: "Ich weiß auch, dass du dir ein Laufrad wünschst. Mal sehen, ob das auf meinen Schlitten passt!" },
  { id: "bausteine", label: "Bausteine", text: "Ich weiß auch, dass du dir Bausteine wünschst. Meine Wichtel sortieren schon fleißig." },
  { id: "puppe", label: "Eine Puppe", text: "Ich weiß auch, dass du dir eine Puppe wünschst. Ich schaue mal, was ich tun kann." },
  { id: "spielfiguren", label: "Spielfiguren", text: "Ich weiß auch, dass du dir Spielfiguren wünschst. Ich schaue mal, was ich tun kann." },
  { id: "buch", label: "Ein Buch", text: "Ich weiß auch, dass du dir ein schönes Buch wünschst. Das ist ein wunderbarer Wunsch." },
  { id: "spiel", label: "Ein Spiel", text: "Ich weiß auch, dass du dir ein Spiel wünschst. Das spielt ihr dann bestimmt alle zusammen." },
  { id: "malsachen", label: "Malsachen", text: "Ich weiß auch, dass du dir neue Malsachen wünschst. Damit malst du bestimmt die schönsten Bilder." },
];

/* ---------- Nachricht des Weihnachtsmanns ---------- */

export const nachrichtOptionen: Option[] = [
  { id: "stolz", label: "Ich bin stolz auf dich", text: "Ich möchte dir etwas Wichtiges sagen, {name}: Ich bin sehr stolz auf dich." },
  { id: "liebgehabt", label: "Du wirst sehr lieb gehabt", text: "Ich möchte dir etwas Wichtiges sagen, {name}: Du wirst ganz, ganz doll lieb gehabt." },
  { id: "einzigartig", label: "Du bist einzigartig", text: "Ich möchte dir etwas Wichtiges sagen, {name}: Es gibt dich nur ein einziges Mal auf der ganzen Welt, und das ist wunderbar." },
  { id: "liste", label: "Du stehst auf der Liste der braven Kinder", text: "Ich möchte dir etwas Wichtiges sagen, {name}: Du stehst auf meiner Liste der lieben Kinder. Ganz weit oben!" },
  { id: "glauben", label: "Glaub immer an dich", text: "Ich möchte dir etwas Wichtiges sagen, {name}: Glaub immer an dich, du kannst so vieles schaffen." },
];

/* ---------- Empfehlung des Weihnachtsmanns ---------- */

export const empfehlungOptionen: Option[] = [
  { id: "zuhoeren", label: "Gut zuhören", text: "Und für das neue Jahr habe ich einen Tipp für dich: Hör immer gut zu, wenn dir jemand etwas erklärt." },
  { id: "gemuese", label: "Mehr Gemüse essen", text: "Und für das neue Jahr habe ich einen Tipp für dich: Iss schön dein Gemüse. Meine Rentiere lieben Karotten!" },
  { id: "aufraeumen", label: "Öfter aufräumen", text: "Und für das neue Jahr habe ich einen Tipp für dich: Räum dein Zimmer öfter auf, dann findest du alles viel schneller." },
  { id: "bruder", label: "Lieb zum Bruder sein", text: "Und für das neue Jahr habe ich einen Tipp für dich: Sei immer lieb zu deinem Bruder." },
  { id: "schwester", label: "Lieb zur Schwester sein", text: "Und für das neue Jahr habe ich einen Tipp für dich: Sei immer lieb zu deiner Schwester." },
  { id: "geschwister", label: "Lieb zu den Geschwistern sein", text: "Und für das neue Jahr habe ich einen Tipp für dich: Sei immer lieb zu deinen Geschwistern." },
  { id: "schlafen", label: "Früh schlafen gehen", text: "Und für das neue Jahr habe ich einen Tipp für dich: Geh abends früh ins Bett, dann hast du viel Kraft zum Spielen." },
  { id: "zaehne", label: "Zähne putzen", text: "Und für das neue Jahr habe ich einen Tipp für dich: Putz deine Zähne jeden Morgen und jeden Abend." },
  { id: "bitte-danke", label: "Bitte und Danke sagen", text: "Und für das neue Jahr habe ich einen Tipp für dich: Vergiss nie die Zauberwörter Bitte und Danke." },
  { id: "mut", label: "Neues ausprobieren", text: "Und für das neue Jahr habe ich einen Tipp für dich: Trau dich, Neues auszuprobieren. Du kannst mehr, als du denkst!" },
];

/* ---------- Wer ist auf dem Familienfoto? ---------- */

export const familienfotoOptionen: Option[] = [
  { id: "familie", label: "Die ganze Familie", text: "Und hier sehe ich deine ganze Familie. Was für eine schöne Familie!" },
  { id: "bruder", label: "Bruder", text: "Und hier sehe ich deinen Bruder. Ihr seid ein tolles Team!" },
  { id: "schwester", label: "Schwester", text: "Und hier sehe ich deine Schwester. Ihr seid ein tolles Team!" },
  { id: "geschwister", label: "Geschwister", text: "Und hier sehe ich deine Geschwister. Ihr seid ein tolles Team!" },
  { id: "oma", label: "Oma", text: "Und hier sehe ich deine Oma. Die hat dich bestimmt ganz doll lieb." },
  { id: "opa", label: "Opa", text: "Und hier sehe ich deinen Opa. Der hat dich bestimmt ganz doll lieb." },
  { id: "grosseltern", label: "Oma und Opa", text: "Und hier sehe ich deine Großeltern. Die haben dich bestimmt ganz doll lieb." },
  { id: "freund", label: "Bester Freund", text: "Und hier sehe ich deinen besten Freund. Echte Freunde sind ein großes Geschenk." },
  { id: "freundin", label: "Beste Freundin", text: "Und hier sehe ich deine beste Freundin. Echte Freundinnen sind ein großes Geschenk." },
  { id: "haustier", label: "Haustier", text: "Und hier sehe ich dein Haustier. Wie süß! Grüß es schön von meinen Rentieren." },
];

/* ---------- Texte zu den freiwilligen Fotos ---------- */
/* Werden nur gesprochen, wenn das jeweilige Foto hochgeladen wurde. */

export const fotoTexte = {
  brief: "Schau mal, das hier liegt auf meiner Werkbank. Das kenne ich doch!",
  besteller: "Und hier ist ein Bild von der Person, die mir den Brief über dich geschrieben hat.",
  zuhause: "Und das hier ist dein Zuhause. Der Stern zeigt mir schon den Weg. Da komme ich an Heiligabend vorbei!",
  /** wird gesprochen, wenn KEIN Foto vom Zuhause hochgeladen wurde */
  zuhauseOhneFoto: "Der Stern zeigt mir schon den Weg zu dir nach Hause!",
};

/* ---------- Anhören-Knopf neben dem Namen ---------- */
/* Diesen Satz spricht der Weihnachtsmann, wenn man auf "Anhören" drückt.
   Kurz halten: Jeder Klick verbraucht ElevenLabs-Guthaben (pro Zeichen). */
export const namenVorschauText = "Hallo {name}! Schön, dass ich dich endlich kennenlerne.";
