# 🎬 Drehbuch: „{name} und der Weihnachtsstern“

Ein persönliches Weihnachtsmärchen in Kinoqualität, **ca. 4 Minuten** lang.

---

## Die Idee in drei Sätzen

In einer stürmischen Nacht bringt eine Schneeeule einen Brief über **{name}** zum Nordpol.
Gerade als der Weihnachtsmann ihn liest, **erlischt der Weihnachtsstern** an seinem Schlitten, und ohne ihn findet er an Heiligabend kein einziges Kind.
Erst als er vorliest, was für ein besonderes Kind {name} ist, leuchtet der Stern heller als je zuvor und zeigt ihm sogar schon den Weg zu {name}s Zuhause.

**Die Botschaft fürs Kind:** *Du bist so besonders, dass du sogar den Weihnachtsstern wieder zum Leuchten bringst.*

---

## So funktioniert die Personalisierung

Der Film wird **einmal** in Kinoqualität mit KI hergestellt (Meta Muse Video 2.0 über Higgsfield).
Für jede Bestellung setzt unsere Website automatisch Folgendes ein:

| Was | Wo im Film |
|---|---|
| **Stimme** des Weihnachtsmanns (ElevenLabs) mit Name, Alter und allen Formular-Auswahlen | durchgehend |
| **Name** als goldene Schrift | Filmtitel, goldenes Buch, Geschenkanhänger, Abspann im Sternenhimmel |
| **Foto des Kindes** | auf der Seite im goldenen Buch |
| **Foto des Bestellers** | an den Brief geheftet |
| **Foto Familie / nahestehende Person** | im Bilderrahmen auf dem Kaminsims |
| **Foto Brief / Geschenk** | auf der Werkbank in der Wichtelwerkstatt |
| **Foto Zuhause** | erscheint im Lichtschein des Weihnachtssterns |

So bekommt jedes Kind „seinen“ Film, ohne dass jedes Mal ein neuer KI-Film entstehen muss.
Das ist schnell (wenige Minuten), günstig und sieht immer gleich gut aus.

> **Fehlt ein freiwilliges Foto**, wird automatisch die Variante **ohne Foto** genommen (in der Tabelle mit ↪ markiert).
> Die Geschichte bleibt trotzdem vollständig.

Der Weihnachtsmann hat einen **dichten Vollbart**, sein Mund ist nie zu sehen.
Deshalb passt die Stimme immer, ohne Lippensynchronisation.

---

## Platzhalter im Text

| Platzhalter | kommt aus dem Formular |
|---|---|
| `{name}` | Vorname (bzw. Aussprache) |
| `{alter}` | Alter in Worten, z. B. „fünf Jahre“ |
| `{besteller}` | „von deiner Mama“, „von deinem Opa“ … |
| `[LIEBLINGSBESCHÄFTIGUNG]` | Auswahl „Lieblingsbeschäftigung“ |
| `[LOB]` | Auswahl „Lob“ |
| `[BEMERKUNG]` | Auswahl „Bemerkung“ |
| `[FAMILIENFOTO]` | Auswahl „Wer ist auf dem Foto?“ |
| `[HERZENSWUNSCH]` | Auswahl „Herzenswunsch“ |
| `[NACHRICHT]` | Auswahl „Nachricht“ |
| `[EMPFEHLUNG]` | Auswahl „Empfehlung“ |

Die Sätze dahinter stehen in `src/config/optionen.ts` und passen schon zur Geschichte
(„Darin steht, dass du …“ = im Brief steht).

---

## Der Film, Szene für Szene

**Legende:** 🎥 = was man sieht · 🖼️ = was eingesetzt wird · 🎅 = was der Weihnachtsmann sagt · 🔊 = Geräusche/Musik

### PROLOG: Der Nordpol (0:00 – 0:35)

**1 · Nordlichter** (≈ 8 s)
🎥 Nachthimmel voller grüner und violetter Nordlichter. Die Kamera schwebt langsam abwärts über eine endlose, glitzernde Schneelandschaft.
🔊 Leise, zauberhafte Musik setzt ein. Wind.
🎅 *„Es war einmal, ganz weit oben im Norden, dort, wo der Schnee niemals schmilzt …“*

**2 · Das Dorf am Nordpol** (≈ 8 s)
🎥 Kamerafahrt über verschneite Tannen auf ein kleines Dorf aus Holzhäusern mit warm leuchtenden Fenstern zu. In der Mitte die große Werkstatt mit rauchendem Schornstein.
🎅 *„… da steht ein kleines Dorf. Und in diesem Dorf wohne ich.“*

**3 · Filmtitel** (≈ 6 s)
🎥 Ruhige Totale auf die Werkstatt, Schnee fällt.
🖼️ Goldene, schimmernde Schrift erscheint: **„{name} und der Weihnachtsstern“**
🔊 Musik schwillt kurz an, ein Glöckchen klingelt.

**4 · Der Weihnachtsmann** (≈ 10 s)
🎥 Innen: gemütliche Stube, knisterndes Kaminfeuer. Der Weihnachtsmann sitzt im großen grünen Ledersessel, dreht sich langsam zur Kamera und schaut freundlich hinein.
🎅 *„Hallo {name}! Hier spricht der Weihnachtsmann, direkt vom Nordpol. Ich möchte dir heute eine Geschichte erzählen. Eine ganz besondere, denn sie handelt von dir.“*

---

### AKT 1: Der Brief (0:35 – 1:25)

**5 · Die Schneeeule** (≈ 8 s)
🎥 Schneesturm in der Nacht. Eine große weiße Schneeeule kämpft sich durch die Flocken, einen versiegelten Umschlag in den Krallen.
🔊 Sturm, Flügelschläge.
🎅 *„Vor ein paar Tagen, in einer stürmischen Nacht, flog eine Schneeeule zu mir. Sie hatte einen Brief dabei.“*

**6 · Das Postfenster** (≈ 6 s)
🎥 Die Eule landet auf dem verschneiten Fensterbrett eines runden Postfensters. Ein Wichtel mit roter Mütze öffnet und nimmt staunend den Brief.

**7 · Der Wichtel rennt** (≈ 7 s)
🎥 Der Wichtel flitzt mit dem Brief durch die belebte Werkstatt, vorbei an Spielzeug, Geschenkbergen und anderen Wichteln, die ihm nachschauen.
🔊 Fröhliche Musik, Werkstattgeräusche.

**8 · Der Brief kommt an** (≈ 8 s)
🎥 Der Wichtel überreicht dem Weihnachtsmann am Kamin den Brief. Der öffnet ihn vorsichtig.
🎅 *„Und stell dir vor: Es war ein Brief {besteller}.“*

**9 · Der Brief, von oben** (≈ 8 s)
🎥 Nahaufnahme von oben: ein handgeschriebener Brief auf altem Holztisch, Kerzenlicht. *(Ruhige Kamera, damit das Foto sauber eingesetzt werden kann.)*
🖼️ Foto des Bestellers, wie mit einer Büroklammer an den Brief geheftet.
🎅 *„Und hier ist ein Bild von der Person, die mir den Brief über dich geschrieben hat.“*
↪ *Ohne Foto:* nur der Brief, der Satz entfällt.

**10 · Das goldene Buch** (≈ 10 s)
🎥 Der Weihnachtsmann holt ein großes, goldenes, verziertes Buch hervor und schlägt es auf. Goldener Staub steigt aus den Seiten.
🎅 *„Dann habe ich mein goldenes Buch aufgeschlagen. Darin steht jedes Kind auf der ganzen Welt.“*

**11 · {name}s Seite** (≈ 10 s)
🎥 Nahaufnahme: aufgeschlagene Buchseite, Pergament mit Goldrand. *(Ruhige Kamera.)*
🖼️ **Foto des Kindes** in einem goldenen Rahmen auf der Seite, darüber in Schreibschrift **{name}**.
🎅 *„Und da bist du ja, {name}! Du bist jetzt schon {alter} alt. Wie schnell die Zeit vergeht!“*

---

### AKT 2: Was im Brief steht (1:25 – 2:25)

**12 · Der Weihnachtsmann liest** (≈ 12 s)
🎥 Der Weihnachtsmann liest im Brief, nickt, schmunzelt. Neben ihm lugt der Wichtel neugierig über seine Schulter.
🎅 *„[LIEBLINGSBESCHÄFTIGUNG]“*

**13 · Ein Stern für {name}** (≈ 10 s)
🎥 Nahaufnahme Buchseite (wie Szene 11). Neben dem Foto leuchtet ein kleiner goldener Stern auf und funkelt.
🖼️ Foto des Kindes + Name (wie Szene 11)
🎅 *„[LOB] Dafür bekommst du einen goldenen Stern in mein Buch.“*

**14 · Der Kaminsims** (≈ 10 s)
🎥 Kamin mit Tannenzweigen, Kerzen und einem leeren, alten Holzbilderrahmen. *(Ruhige Kamera.)*
🖼️ Familienfoto im Bilderrahmen
🎅 *„[FAMILIENFOTO]“*
↪ *Ohne Foto:* Szene entfällt.

**15 · Das Lächeln** (≈ 8 s)
🎥 Großaufnahme Weihnachtsmann: warme Augen, Lachfältchen, er legt die Hand aufs Herz.
🎅 *„[BEMERKUNG]“*

---

### AKT 3: Der Weihnachtsstern erlischt (2:25 – 3:15)

**16 · Alarm!** (≈ 6 s)
🎥 Plötzlich flackern alle Lichter. Eine große Glocke läutet, Wichtel schauen erschrocken auf.
🔊 Musik bricht ab, Glocke, aufgeregtes Gemurmel.
🎅 *„Doch plötzlich … läuteten alle Glocken am Nordpol.“*

**17 · Der Stall** (≈ 8 s)
🎥 Der Weihnachtsmann eilt mit Laterne durch den Schnee zum Stall. Drinnen der prächtige rote Schlitten, die Rentiere schnauben unruhig. Vorne am Schlitten hängt eine große Sternenlaterne, aber sie ist **dunkel**.
🎅 *„Der Weihnachtsstern an meinem Schlitten war erloschen! Ohne ihn finde ich an Heiligabend kein einziges Kind.“*

**18 · Die Erinnerung** (≈ 10 s)
🎥 Der Weihnachtsmann kniet vor der dunklen Laterne, die Wichtel stehen besorgt im Halbkreis. Er schaut ins goldene Buch.
🎅 *„Aber dann fiel es mir wieder ein: Der Weihnachtsstern leuchtet nur, wenn er etwas ganz Wunderbares hört. Etwas über ein ganz besonderes Kind.“*

**19 · Die Worte** (≈ 10 s)
🎥 Der Weihnachtsmann hält das aufgeschlagene goldene Buch vor die Laterne. Goldene Funken lösen sich von den Seiten und schweben zum Stern.
🎅 *„[NACHRICHT]“*

**20 · Der Stern leuchtet!** (≈ 8 s)
🎥 Der Stern erwacht und leuchtet heller als je zuvor. Warmes, goldenes Licht flutet den ganzen Stall, die Rentiere heben die Köpfe, die Wichtel jubeln und werfen ihre Mützen hoch.
🔊 Musik setzt groß und feierlich wieder ein.
🎅 *„Und schau nur! Er leuchtete so hell wie noch nie. Wegen dir, {name}!“*

**21 · Der Weg zu dir** (≈ 10 s)
🎥 Nahaufnahme des Sterns. In seinem Lichtschein erscheint wie ein Bild in einer Kristallkugel …
🖼️ … das Foto des Zuhauses, sanft leuchtend und funkelnd.
🎅 *„Und das hier ist dein Zuhause. Der Stern zeigt mir schon den Weg. Da komme ich an Heiligabend vorbei!“*
↪ *Ohne Foto:* Im Licht erscheint eine verschneite Kleinstadt bei Nacht.
🎅 *„Der Stern zeigt mir schon den Weg zu dir nach Hause!“*

---

### AKT 4: Die Vorbereitung (3:15 – 3:55)

**22 · Die Werkstatt** (≈ 10 s)
🎥 Wichtel hämmern, nähen, malen und verpacken im Licht hunderter Laternen. Spielzeug fliegt von Hand zu Hand.
🎅 *„[HERZENSWUNSCH]“*

**23 · Die Werkbank** (≈ 8 s)
🎥 Nahaufnahme: alte Werkbank mit Werkzeug, Geschenkpapier und Schleifen. *(Ruhige Kamera.)*
🖼️ Foto vom Brief / Geschenk auf der Werkbank
🎅 *„Schau mal, das hier liegt auf meiner Werkbank. Das kenne ich doch!“*
↪ *Ohne Foto:* Szene entfällt.

**24 · Der Geschenkanhänger** (≈ 6 s)
🎥 Wichtelhände binden eine rote Schleife um ein Geschenk und hängen einen Anhänger daran. *(Anhänger ruhig im Bild.)*
🖼️ Auf dem Anhänger in Schreibschrift: **Für {name}**

**25 · Die Rentiere** (≈ 10 s)
🎥 Wichtel spannen die Rentiere an. Eines bekommt eine Karotte und knabbert zufrieden.
🎅 *„[EMPFEHLUNG]“*

---

### FINALE: Der Flug (3:55 – 4:30)

**26 · Abschied am Schlitten** (≈ 10 s)
🎥 Der Weihnachtsmann steigt in den Schlitten, der Stern leuchtet vorne. Er dreht sich zur Kamera und winkt.
🎅 *„So, {name}, jetzt muss ich los, die Wichtel warten schon. Ich wünsche dir und deiner Familie ein wunderschönes Weihnachtsfest!“*
🔊 *(Platz für ein echtes „Ho, ho, ho!“, sobald es eine Tondatei gibt.)*

**27 · Abflug** (≈ 8 s)
🎥 Der Schlitten hebt ab, gleitet über die verschneiten Dächer und fliegt vor dem riesigen Vollmond vorbei. Der Stern zieht eine goldene Spur.
🔊 Glöckchen, Musik zum Höhepunkt.

**28 · Abspann** (≈ 8 s)
🎥 Sternenhimmel über dem Nordpol, die goldene Spur des Schlittens funkelt noch.
🖼️ Die Sterne bilden die Schrift: **„Frohe Weihnachten, {name}!“**, darunter klein „Post vom Nordpol“.
🔊 Musik klingt aus.

---

## Länge

- **Gesprochener Text:** etwa 2½–3 Minuten (je nach Auswahl)
- **Ganzer Film:** etwa **4 – 4½ Minuten**, mit allen Fotos. Ohne freiwillige Fotos etwa 3½ Minuten.
- Die Szenen passen sich automatisch an die Länge der gesprochenen Sätze an (das Bild läuft ruhig weiter, bis der Satz zu Ende ist).

---

## Herstellung mit Higgsfield (Meta Muse Video 2.0)

**Warum Muse Video 2.0:** sehr realistische Bilder, Clips von 4 bis 30 Sekunden, und es kann sich an **Referenzbildern** orientieren. Das ist wichtig, damit der Weihnachtsmann in jeder Szene gleich aussieht.

**Reihenfolge:**

1. **Referenzbilder erstellen (günstig, ca. 1 Credit pro Bild):**
   - der Weihnachtsmann (vorne, seitlich, im Sessel)
   - ein Wichtel
   - die Schneeeule
   - die Stube mit Kamin
   - die Werkstatt
   - das goldene Buch
   - der Schlitten mit Sternenlaterne (dunkel und leuchtend)
   - das Dorf

   Du suchst jeweils die schönste Variante aus.
2. **Probeszene:** eine einzige Szene als Video (z. B. Nr. 4, der Weihnachtsmann im Sessel), damit du Qualität und Kosten siehst.
3. **Alle 28 Szenen** als Video erzeugen, immer mit den Referenzbildern.
4. **Einbauen:** Ich hinterlege die Clips in Supabase und baue den Videoschnitt bei Creatomate auf das neue Drehbuch um (Fotos, Name, Stimme, Musik).

**Wichtig beim Erzeugen:**

- Szenen mit eingesetztem Foto (9, 11, 13, 14, 21, 23, 24) werden mit **ruhiger, fester Kamera** erzeugt, damit das Foto sauber „im Bild sitzt“.
- Der Mund des Weihnachtsmanns ist **immer vom Bart verdeckt**, er spricht im Bild nie sichtbar.
- Muse erzeugt eigene Geräusche (Feuer, Wind, Glocken). Die behalten wir leise im Hintergrund, die Stimme kommt von ElevenLabs.
- Muse liefert 720p. Das sieht auf Handy, Tablet und Laptop sehr gut aus.

**Kosten (Stand heute):** Muse Video 2.0 kostet etwa **1 Credit pro Sekunde** (10-Sekunden-Szene = 10 Credits).
- Alle 28 Szenen zusammen: rund **250 Credits**.
- Mit Fehlversuchen und zweiten Takes realistisch **400 – 500 Credits**.
- Dazu die Referenzbilder: ca. 30 – 50 Credits.

Du hast gerade 58 Credits, das reicht für die Referenzbilder und 1 – 2 Probeszenen.
Für den ganzen Film brauchst du mehr Credits. Das ist aber eine **einmalige** Ausgabe: Danach kostet jede Bestellung nur noch die Stimme und den Videoschnitt, wie bisher.
Vor jedem Schritt nenne ich dir die genauen Kosten, bevor etwas erzeugt wird.
