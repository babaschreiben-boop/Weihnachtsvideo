# 🎬 Drehbuch: „{name} und der Weihnachtsstern“

Ein persönliches Weihnachtsmärchen in Kinoqualität, **ca. 4½ – 5 Minuten** lang.

---

## Die Idee in drei Sätzen

In einer stürmischen Nacht bringt eine Schneeeule einen Brief über **{name}** zum Nordpol.
Gerade als der Weihnachtsmann ihn liest, **erlischt der Weihnachtsstern** an seinem Schlitten, und ohne ihn findet er an Heiligabend kein einziges Kind.
Erst als er vorliest, was für ein besonderes Kind {name} ist, leuchtet der Stern heller als je zuvor und zeigt ihm sogar schon den Weg zu {name}s Zuhause.

**Die Botschaft fürs Kind:** *Du bist so besonders, dass du sogar den Weihnachtsstern wieder zum Leuchten bringst.*

---

## Die Figuren

| Figur | Wer sie ist | Ihre kleine Nebengeschichte |
|---|---|---|
| **Der Weihnachtsmann** | warmherzig, dichter weißer Vollbart, kleine runde Brille | erzählt die ganze Geschichte |
| **Flocke**, der kleinste Wichtel | tollpatschig, aber mit dem größten Herzen am Nordpol | stolpert mit dem Brief durch die Werkstatt, hat in der Not die rettende Idee und versteckt sich am Ende heimlich im Geschenkesack |
| **Eulalia**, die Schneeeule | bringt den Brief durch den Sturm | ist ganz verrückt nach Plätzchen und stibitzt immer eins, wenn keiner hinschaut. Am Ende fliegt sie neben dem Schlitten her |
| **Funkel**, das Rentier mit der roten Nase | junges, aber schon kräftiges Rentier mit Geweih und einer leuchtend roten Nase | soll in diesem Jahr zum ersten Mal ganz vorne am Schlitten ziehen und ist furchtbar aufgeregt. Als der Stern wieder leuchtet, fasst Funkel Mut und führt den Schlitten an |
| **Der Schlitten** | prächtiger roter Holzschlitten mit Goldverzierungen, vorne die große Sternenlaterne | ohne den leuchtenden Stern kann er nicht losfliegen |

**Hinweis:** Funkel hat eine rote Nase, ist aber unsere eigene Figur mit eigenem Namen. Den Weg leuchtet bei uns der Weihnachtsstern, nicht die Nase.

Die Nebenfiguren sprechen **nicht**, sie erzählen ihre Geschichten nur mit Bildern: mit Blicken, Gesten und kleinen Missgeschicken.
Dadurch gibt es zwischen den gesprochenen Sätzen immer etwas zu entdecken, und die Geschichte bleibt lebendig.

---

## So funktioniert die Personalisierung

Der Film wird **einmal** in Kinoqualität mit KI hergestellt (Meta Muse Video 2.0 über Higgsfield).
Für jede Bestellung setzt unsere Website automatisch Folgendes ein:

| Was | Wo im Film |
|---|---|
| **Stimme** des Weihnachtsmanns (ElevenLabs) mit Name, Alter und allen Formular-Auswahlen | durchgehend |
| **Name** als goldene Schrift | Filmtitel, goldenes Buch, Geschenkanhänger, Sternenhimmel im Abspann |
| **Foto des Kindes** | auf der Seite im goldenen Buch |
| **Foto des Bestellers** | an den Brief geheftet |
| **Foto Familie / nahestehende Person** | im Bilderrahmen auf dem Kaminsims |
| **Foto Brief / Geschenk** | auf der Werkbank in der Wichtelwerkstatt |
| **Foto Zuhause** | erscheint im Lichtschein des Weihnachtssterns |

So bekommt jedes Kind „seinen“ Film, ohne dass jedes Mal ein neuer KI-Film entstehen muss.
Das geht schnell (wenige Minuten), ist günstig und sieht immer gleich gut aus.

> **Fehlt ein freiwilliges Foto**, wird automatisch die Variante **ohne Foto** genommen (in den Szenen mit ↪ markiert).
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

### PROLOG: Der Flug zum Nordpol (0:00 – 1:00)

*Wie der Anfang eines Kinofilms: Die Kamera fliegt ohne Schnitt-Gefühl über den Nordpol bis in die Werkstatt.
Fast ohne Worte, getragen von großer, zauberhafter Musik.*

**1 · Sternenhimmel** (≈ 5 s)
🎥 Schwarzes Bild. Langsam erscheinen Sterne, dann ziehen grüne und violette Nordlichter wie Vorhänge über den Himmel.
🔊 Ein einzelnes Glöckchen. Dann setzt leise Musik ein.

**2 · Über das Eismeer** (≈ 8 s)
🎥 Die Kamera senkt sich und fliegt dicht über ein dunkles, glitzerndes Polarmeer. Riesige Eisberge, in denen sich die Nordlichter spiegeln.
🔊 Wind, leises Knacken von Eis. Musik wird größer.

**3 · Die Eisbären** (≈ 6 s)
🎥 Auf einer Eisscholle schauen eine Eisbärenmutter und ihr Junges neugierig nach oben, als die Kamera an ihnen vorbeirauscht.

**4 · Die Rentierherde** (≈ 8 s)
🎥 Über einer weiten Schneeebene galoppiert eine Rentierherde, Schnee stiebt auf. Mittendrin ein Rentier mit leuchtend roter Nase, das übermütig einen Hüpfer macht: **Funkel**.

**5 · Durch die Eisberge** (≈ 7 s)
🎥 Die Kamera fliegt durch eine enge Schlucht zwischen schneebedeckten Gipfeln. Am Ende öffnet sich der Blick in ein Tal voller warmer Lichter.

**6 · Das Dorf** (≈ 8 s)
🎥 Ein verschneites Dorf aus Holzhäusern mit leuchtenden Fenstern und rauchenden Schornsteinen. Wichtel machen eine Schneeballschlacht, ein Wegweiser aus Zuckerstange zeigt „Nordpol“. In der Mitte thront die große Werkstatt.
🎅 *„Es war einmal, ganz weit oben im Norden, dort, wo der Schnee niemals schmilzt …“*

**7 · Filmtitel** (≈ 6 s)
🎥 Die Kamera hält kurz über dem Dorf inne, Schnee fällt.
🖼️ Goldene, schimmernde Schrift erscheint: **„{name} und der Weihnachtsstern“**
🔊 Musik erreicht ihren ersten Höhepunkt.

**8 · Hinein in die Werkstatt** (≈ 8 s)
🎥 Die Kamera fliegt auf das große, runde Fenster der Werkstatt zu, hindurch, und hinein in eine riesige Halle: Hunderte Wichtel hämmern, nähen, malen. Spielzeugzüge fahren auf Schienen unter der Decke.
🎅 *„… da steht meine Werkstatt. Und hier wohne ich.“*

**9 · Der Weihnachtsmann** (≈ 10 s)
🎥 Die Kamera gleitet weiter in eine gemütliche Stube mit knisterndem Kamin. Der Weihnachtsmann sitzt im großen grünen Ledersessel, neben ihm ein Teller mit Plätzchen. Er dreht sich langsam zur Kamera und schaut freundlich hinein.
🎅 *„Hallo {name}! Hier spricht der Weihnachtsmann, direkt vom Nordpol. Ich möchte dir heute eine Geschichte erzählen. Eine ganz besondere, denn sie handelt von dir.“*

---

### AKT 1: Der Brief (1:00 – 2:00)

**10 · Eulalia im Sturm** (≈ 8 s)
🎥 Schneesturm in der Nacht. Die große weiße Schneeeule **Eulalia** kämpft sich durch die Flocken, einen versiegelten Umschlag in den Krallen.
🔊 Sturm, Flügelschläge.
🎅 *„Vor ein paar Tagen, in einer stürmischen Nacht, flog eine Schneeeule zu mir. Sie hatte einen Brief dabei.“*

**11 · Das Postfenster** (≈ 6 s)
🎥 Eulalia landet etwas unsanft auf dem verschneiten Fensterbrett eines runden Postfensters und schüttelt sich den Schnee aus dem Gefieder. Der kleine Wichtel **Flocke** öffnet und nimmt staunend den Brief.

**12 · Flocke rennt** (≈ 8 s)
🎥 Flocke flitzt mit dem Brief durch die Werkstatt, stolpert über einen Spielzeugzug, der Brief segelt durch die Luft, und Flocke fängt ihn im letzten Moment mit einem Hechtsprung. Die anderen Wichtel schauen kopfschüttelnd hinterher.
🔊 Fröhliche Musik, Poltern, ein erleichtertes Kichern.

**13 · Der Brief kommt an** (≈ 8 s)
🎥 Flocke, ganz außer Atem und mit schiefer Mütze, überreicht dem Weihnachtsmann am Kamin den Brief. Der Weihnachtsmann rückt ihm schmunzelnd die Mütze gerade und öffnet den Brief.
🎅 *„Und stell dir vor: Es war ein Brief {besteller}.“*

**14 · Der Brief, von oben** (≈ 8 s)
🎥 Nahaufnahme von oben: ein handgeschriebener Brief auf altem Holztisch, Kerzenlicht. *(Ruhige Kamera, damit das Foto sauber eingesetzt werden kann.)*
🖼️ Foto des Bestellers, wie mit einer Büroklammer an den Brief geheftet.
🎅 *„Und hier ist ein Bild von der Person, die mir den Brief über dich geschrieben hat.“*
↪ *Ohne Foto:* nur der Brief, der Satz entfällt.

**15 · Das goldene Buch** (≈ 10 s)
🎥 Der Weihnachtsmann holt ein großes, goldenes, verziertes Buch hervor und schlägt es auf. Goldener Staub steigt aus den Seiten. Hinter ihm landet Eulalia leise auf der Sessellehne und schielt zum Plätzchenteller.
🎅 *„Dann habe ich mein goldenes Buch aufgeschlagen. Darin steht jedes Kind auf der ganzen Welt.“*

**16 · {name}s Seite** (≈ 10 s)
🎥 Nahaufnahme: aufgeschlagene Buchseite, Pergament mit Goldrand. *(Ruhige Kamera.)*
🖼️ **Foto des Kindes** in einem goldenen Rahmen auf der Seite, darüber in Schreibschrift **{name}**.
🎅 *„Und da bist du ja, {name}! Du bist jetzt schon {alter} alt. Wie schnell die Zeit vergeht!“*

---

### AKT 2: Was im Brief steht (2:00 – 3:00)

**17 · Der Weihnachtsmann liest** (≈ 12 s)
🎥 Der Weihnachtsmann liest im Brief, nickt, schmunzelt. Flocke lugt neugierig über seine Schulter und versucht mitzulesen.
🎅 *„[LIEBLINGSBESCHÄFTIGUNG]“*

**18 · Der Plätzchenklau** (≈ 5 s)
🎥 Nahaufnahme Plätzchenteller. Ein Eulenschnabel schiebt sich ins Bild und zieht ganz vorsichtig ein Plätzchen weg. Ein Plätzchen weniger.
🔊 Leises Knuspern, ein verschmitztes Musik-Zwinkern.

**19 · Ein Stern für {name}** (≈ 10 s)
🎥 Nahaufnahme Buchseite (wie Szene 16). Neben dem Foto leuchtet ein kleiner goldener Stern auf und funkelt.
🖼️ Foto des Kindes + Name (wie Szene 16)
🎅 *„[LOB] Dafür bekommst du einen goldenen Stern in mein Buch.“*

**20 · Der Kaminsims** (≈ 10 s)
🎥 Kamin mit Tannenzweigen, Kerzen und einem alten Holzbilderrahmen. *(Ruhige Kamera.)*
🖼️ Familienfoto im Bilderrahmen
🎅 *„[FAMILIENFOTO]“*
↪ *Ohne Foto:* Szene entfällt.

**21 · Ertappt!** (≈ 7 s)
🎥 Der Weihnachtsmann greift nach einem Plätzchen, doch der Teller ist leer. Er dreht sich langsam um: Eulalia sitzt auf der Sessellehne, Krümel am Schnabel, und schaut ganz unschuldig an die Decke. Der Weihnachtsmann schüttelt schmunzelnd den Kopf.

**22 · Das Lächeln** (≈ 8 s)
🎥 Großaufnahme Weihnachtsmann: warme Augen, Lachfältchen, er legt die Hand aufs Herz.
🎅 *„[BEMERKUNG]“*

---

### AKT 3: Der Weihnachtsstern erlischt (3:00 – 3:55)

**23 · Alarm!** (≈ 6 s)
🎥 Plötzlich flackern alle Lichter. Eine große Glocke läutet. Wichtel lassen vor Schreck ihr Werkzeug fallen, Flocke fällt fast vom Hocker.
🔊 Musik bricht ab, Glocke, aufgeregtes Gemurmel.
🎅 *„Doch plötzlich … läuteten alle Glocken am Nordpol.“*

**24a · Der Stern geht aus** (≈ 6 s)
🎥 Nahaufnahme: Die goldene Sternenlaterne am Schlitten flackert sanft wie eine Kerze im Wind und erlischt langsam. Ein paar letzte Funken rieseln herab. *(Zeigt, warum alle besorgt sind.)*

**24 · Der dunkle Stern** (≈ 8 s)
🎥 Der Weihnachtsmann eilt mit Laterne durch den Schnee zum Stall. Drinnen der prächtige rote Schlitten, die Rentiere schnauben unruhig. Vorne am Schlitten hängt eine große Sternenlaterne, aber sie ist **dunkel**. Funkel lässt traurig den Kopf hängen, seine rote Nase leuchtet nur noch schwach.
🎅 *„Der Weihnachtsstern an meinem Schlitten war erloschen! Ohne ihn finde ich an Heiligabend kein einziges Kind.“*

**25 · Ratlos** (≈ 7 s)
🎥 Der Weihnachtsmann steht ruhig neben dem Schlitten, schaut nachdenklich auf den dunklen Stern und streicht sich grübelnd über den Bart. Die Wichtel schauen neugierig, einer kratzt sich am Kopf. *(Nachdenklich, nicht traurig, damit kleine Kinder sich nicht sorgen.)*

**26 · Flockes Idee** (≈ 9 s)
🎥 Flocke zupft den Weihnachtsmann am Mantel und deutet aufgeregt auf das goldene Buch unter seinem Arm. Der Weihnachtsmann schaut ihn an, dann das Buch, und seine Augen beginnen zu leuchten.
🎅 *„Da zupfte mich Flocke, mein kleinster Wichtel, am Mantel. Und mir fiel es wieder ein: Der Weihnachtsstern leuchtet nur, wenn er etwas ganz Wunderbares hört. Etwas über ein ganz besonderes Kind.“*

**27 · Die Worte** (≈ 10 s)
🎥 Der Weihnachtsmann hält das aufgeschlagene goldene Buch vor die Laterne. Goldene Funken lösen sich von den Seiten und schweben zum Stern.
🎅 *„[NACHRICHT]“*

**28 · Der Stern leuchtet!** (≈ 8 s)
🎥 Der Stern erwacht und leuchtet heller als je zuvor. Warmes, goldenes Licht flutet den ganzen Stall. Die Wichtel jubeln und werfen ihre Mützen hoch, Flocke macht einen Freudensprung. Funkel hebt stolz den Kopf, seine rote Nase leuchtet wieder hell.
🔊 Musik setzt groß und feierlich wieder ein.
🎅 *„Und schau nur! Er leuchtete so hell wie noch nie. Wegen dir, {name}!“*

**29 · Der Weg zu dir** (≈ 10 s)
🎥 Nahaufnahme des Sterns. In seinem Lichtschein erscheint wie ein Bild in einer Kristallkugel …
🖼️ … das Foto des Zuhauses, sanft leuchtend und funkelnd.
🎅 *„Und das hier ist dein Zuhause. Der Stern zeigt mir schon den Weg. Da komme ich an Heiligabend vorbei!“*
↪ *Ohne Foto:* Im Licht erscheint eine verschneite Kleinstadt bei Nacht.
🎅 *„Der Stern zeigt mir schon den Weg zu dir nach Hause!“*

---

### AKT 4: Die Vorbereitung (3:55 – 4:35)

**30 · Die Werkstatt** (≈ 10 s)
🎥 Wichtel hämmern, nähen, malen und verpacken im Licht hunderter Laternen. Spielzeug fliegt von Hand zu Hand.
🎅 *„[HERZENSWUNSCH]“*

**31 · Die Werkbank** (≈ 8 s)
🎥 Nahaufnahme: alte Werkbank mit Werkzeug, Geschenkpapier und Schleifen. *(Ruhige Kamera.)*
🖼️ Foto vom Brief / Geschenk auf der Werkbank
🎅 *„Schau mal, das hier liegt auf meiner Werkbank. Das kenne ich doch!“*
↪ *Ohne Foto:* Szene entfällt.

**32 · Flocke schreibt** (≈ 7 s)
🎥 Flocke sitzt am Tisch, streckt vor Konzentration die Zungenspitze raus und schreibt mit einer Feder auf einen Geschenkanhänger. Er bindet ihn stolz an ein Geschenk mit roter Schleife. *(Anhänger am Ende ruhig im Bild.)*
🖼️ Auf dem Anhänger in Schreibschrift: **Für {name}**

**33 · Funkel darf nach vorn** (≈ 10 s)
🎥 Wichtel spannen die Rentiere vor den Schlitten. Der Weihnachtsmann führt Funkel ganz nach vorne, direkt unter den leuchtenden Stern, und gibt ihm eine Karotte. Funkel knabbert und schnaubt stolz.
🎅 *„[EMPFEHLUNG]“*

---

### FINALE: Der Flug (4:35 – 5:10)

**34 · Abschied am Schlitten** (≈ 10 s)
🎥 Flocke reicht dem Weihnachtsmann eine Plätzchendose (Eulalia schaut sehnsüchtig hinterher). Er steigt in den Schlitten, der Stern leuchtet vorne, Funkel scharrt ungeduldig mit dem Huf. Er dreht sich zur Kamera und winkt.
🎅 *„So, {name}, jetzt muss ich los, die Wichtel warten schon. Ich wünsche dir und deiner Familie ein wunderschönes Weihnachtsfest!“*
🔊 *(Platz für ein echtes „Ho, ho, ho!“, sobald es eine Tondatei gibt.)*

**35 · Abflug** (≈ 8 s)
🎥 Der Schlitten hebt ab, Funkel vorneweg. Er gleitet über die verschneiten Dächer des Dorfes, Wichtel winken von unten. Eulalia fliegt neben dem Schlitten her.
🔊 Glöckchen, Musik zum Höhepunkt.

**36 · Vor dem Mond** (≈ 7 s)
🎥 Der Schlitten fliegt als Silhouette vor einem riesigen Vollmond vorbei und zieht eine goldene Sternenspur hinter sich her.

**37 · Abspann** (≈ 8 s)
🎥 Sternenhimmel über dem Nordpol, die goldene Spur funkelt noch.
🖼️ Die Sterne bilden die Schrift: **„Frohe Weihnachten, {name}!“**, darunter klein „Post vom Nordpol“.
🔊 Musik klingt aus.

**38 · Nach dem Abspann** (≈ 5 s)
🎥 Im Geschenkesack auf dem fliegenden Schlitten bewegt sich etwas. Flocke streckt den Kopf heraus, grinst breit in die Kamera und zwinkert. Er ist heimlich mitgeflogen.
🔊 Ein kleines Kichern, ein letztes Glöckchen.

---

## Länge

- **Gesprochener Text:** etwa 2½–3 Minuten (je nach Auswahl)
- **Ganzer Film:** etwa **4½ – 5 Minuten**, mit allen Fotos. Ohne freiwillige Fotos etwa 4 Minuten.
- Die Szenen passen sich automatisch an die Länge der gesprochenen Sätze an (das Bild läuft ruhig weiter, bis der Satz zu Ende ist).

---

## Herstellung mit Higgsfield (Meta Muse Video 2.0)

**Warum Muse Video 2.0:** sehr realistische Bilder, Clips von 4 bis 30 Sekunden, und es kann sich an **Referenzbildern** orientieren. Das ist wichtig, damit der Weihnachtsmann, Flocke, Eulalia, Funkel und der Schlitten in jeder Szene gleich aussehen.

**Reihenfolge:**

1. **Referenzbilder erstellen** (ca. 1 Credit pro Bild). Du suchst jeweils die schönste Variante aus.
   - **Figuren:** Weihnachtsmann, Flocke, Eulalia, Funkel
   - **Orte:** Dorf, Werkstatt-Halle, Stube mit Kamin, Stall
   - **Dinge:** goldenes Buch, Schlitten mit Sternenlaterne (dunkel und leuchtend)
2. **Probeszene:** eine einzige Szene als Video (z. B. Nr. 9, der Weihnachtsmann im Sessel), damit du Qualität und Kosten siehst.
3. **Alle Szenen** als Video erzeugen, immer mit den Referenzbildern.
   - Den Prolog-Flug (Szenen 1–8) erzeugen wir als lange, zusammenhängende Clips. Muse kann Videos **verlängern**, so wirkt der Flug wie aus einem Guss.
4. **Einbauen:** Ich hinterlege die Clips in Supabase und baue den Videoschnitt bei Creatomate auf das neue Drehbuch um (Fotos, Name, Stimme, Musik).

**Wichtig beim Erzeugen:**

- Szenen mit eingesetztem Foto oder Namen (7, 14, 16, 19, 20, 29, 31, 32, 37) werden mit **ruhiger, fester Kamera** erzeugt, damit das Foto bzw. die Schrift sauber „im Bild sitzt“.
- Der Mund des Weihnachtsmanns ist **immer vom Bart verdeckt**, er spricht im Bild nie sichtbar.
- Muse erzeugt eigene Geräusche (Feuer, Wind, Glocken). Die behalten wir leise im Hintergrund, die Stimme kommt von ElevenLabs.
- Muse liefert 720p. Das sieht auf Handy, Tablet und Laptop sehr gut aus.

**Kosten (Stand heute):** Muse Video 2.0 kostet etwa **1 Credit pro Sekunde** (10-Sekunden-Szene = 10 Credits).

| Posten | Credits |
|---|---|
| Alle 38 Szenen zusammen (ca. 5 Minuten) | rund **300** |
| Realistisch, mit Fehlversuchen und zweiten Takes | **450 – 600** |
| Dazu die Referenzbilder | ca. 30 – 60 |

Du hast gerade 54 Credits, das reicht für die Referenzbilder und eine Probeszene.
Für den ganzen Film brauchst du mehr Credits. Das ist aber eine **einmalige** Ausgabe: Danach kostet jede Bestellung nur noch die Stimme und den Videoschnitt, wie bisher.
Vor jedem Schritt nenne ich dir die genauen Kosten, bevor etwas erzeugt wird.

---

## Ausgewählte Vorlagebilder (Higgsfield)

Diese Bilder sind die festen Vorlagen. Jede Videoszene wird mit ihnen erzeugt, damit alle Figuren immer gleich aussehen.
Die Nummer ist die Auftrags-ID bei Higgsfield.

| Figur / Ort | Higgsfield-ID | Notiz |
|---|---|---|
| Weihnachtsmann | `2891a84e-0533-4f9f-9f31-0d8ccaefe728` | im Sessel am Kamin, wärmstes Licht, Mund ganz vom Bart verdeckt |
| Flocke (Wichtel) | `393f658a-a3de-40c5-9ddb-aa65af89cfee` | echtes Kind im Wichtelkostüm, rote Locken, roter Filzhut mit Glöckchen, grüne Tunika, roter Schal |
| Eulalia (sitzend) | `4511f43d-2504-4d5d-95a3-d90782ee8766` | auf dem verschneiten Fensterbrett, frecher Blick |
| Eulalia (fliegend) | `fdaa90d9-8598-41be-a39d-3163bc67a21f` | fliegt mit dem Brief durchs Nordlicht |
| Goldenes Buch (aufgeschlagen) | `d6e5cab2-4a78-4215-bfe4-22e0b799fd72` | von oben, leerer ovaler Goldrahmen fürs Kinderfoto |
| Goldenes Buch (geschlossen) | `219c3812-6687-4772-8fb6-64fcc21fb781` | Goldeinband mit Edelstein-Stern und Schließe |
| Funkel (Stall) | `790e6672-8d02-4e75-863a-d929d65df975` | Geweih, leuchtend rote Nase, rotes Geschirr mit Glöckchen |
| Funkel (Schnee) | `bfdb78ef-9833-4168-893b-93b56b97903a` | draußen unter Nordlichtern, Kopf stolz erhoben |
| Schlitten (Stern dunkel) | `a8a683b8-f19c-4b37-ad62-92cb5d8b6152` | im Stall, Sternenlaterne erloschen |
| Schlitten (Stern leuchtet) | `c4e58e2d-c015-4c7b-a366-222d49ecc244` | draußen im Schnee, Stern strahlt golden |
| Dorf (Luftbild, Nacht) | `6eb52d28-1564-4631-a16d-1ea0d9feea15` | Werkstatt mit rundem Fenster in der Mitte, Nordlichter |
| Werkstatt-Halle innen | `9ad04bd0-2f33-46c9-b4da-9bfcd76dfbf5` | Rundfenster mit Nordlicht, Elfen, Spielzeugbahn auf der Galerie |

Probeszene (Szene 9, Muse Video 2.0, 8 s, 8 Credits): Job `0935220f-5161-4898-9e5a-6ada8133b8de`

### Erzeugte Szenen (Muse Video 2.0)

| Szene | Job-ID | Status |
|---|---|---|
| 1 Sternenhimmel | `efc8bae7-264c-4088-824d-305ed5cd22b7` | ✅ fertig |
| 2 Eismeer | `d7886ac8-f98e-4bb6-bb38-433631499d19` | ✅ fertig |
| 3 Eisbären (Doku-Stil) | `249838fc-c7bc-4d75-9d35-7b5788b5c6ec` | ✅ fertig |
| 4 Rentierherde | `befb5df3-d61f-4139-8519-83dc8bb48b8d` | ✅ fertig |
| 5 Schlucht | `7b4751ec-5577-4290-86d6-8938f92c441f` | ✅ fertig |
| 6 Dorf | `7a341a16-4302-48cb-a08f-0e7f237e8acd` | ✅ fertig |
| 7 Filmtitel (Kamera fest) | `f2905ed7-4507-454d-ac89-266c61885bba` | ✅ fertig |
| 8 In die Werkstatt | `03bb4ffd-c9b9-444c-a813-b1a663c96ef7` | ✅ fertig |
| 9 Weihnachtsmann | `0935220f-5161-4898-9e5a-6ada8133b8de` | ✅ Probeszene |
| 10 Eulalia im Sturm | `a6f77762-7ba1-4e31-9cf8-e997a67e510a` | ✅ fertig |
| 11 Postfenster | `70e75400-4a7a-4de5-95a9-4c874501bd07` | ✅ fertig |
| 12 Flocke rennt | `bb981480-c3b8-457e-a490-0af841cea3a6` | ✅ fertig |
| 13 Brief kommt an | `9947d661-46ca-45ab-a6f5-18692cfcb04a` | ✅ fertig |
| 14 Brief von oben (Kamera fest) | `15b200bf-9835-44ca-b7c0-ce17250ae649` | ✅ fertig |
| 15 Goldenes Buch | `c6d2f23a-129e-47f6-847c-6e01add92114` | ✅ fertig |
| 16 Seite des Kindes (Kamera fest) | `1a9038c6-7bd6-435f-a2d6-fbb5263cf247` | ✅ fertig |
| 17 Weihnachtsmann liest | `2c1ca418-e72b-4890-9393-92dead198aca` | ✅ fertig |
| 18 Plätzchenklau | `ab473942-a354-4ba2-98f8-a246c2d831d8` | ✅ fertig |
| 19 Stern im Buch (Kamera fest) | `50353cd1-d617-48a1-9f35-cc5141eb8c95` | ✅ fertig |
| 20 Kaminsims (Kamera fest, Rahmen hochkant) | `c36a9030-80b8-487d-a935-f531ef30932e` | ✅ fertig |
| 21 Ertappt! | `2aba4731-58de-4200-9231-35e618f8f630` | ✅ fertig |
| 22 Das Lächeln | `dffd9981-1605-4a6c-9b24-0e9ddcb672a5` | ✅ fertig |
| 23 Alarm! | `73b6c2e1-9c35-4d41-af5e-852ba7761c63` | ✅ fertig |
| 24 Der dunkle Stern | `a0a47f5f-8280-4365-b6e2-942d4e79cb83` | ✅ fertig |
| 24a Der Stern geht aus | `4cf9ce36-a037-4e2d-827d-691ba9ea179f` | ✅ fertig |
| 25 Ratlos (stehend, nachdenklich) | `c877a05e-41c9-445b-9757-d895f7faf0f4` | ✅ fertig |
| 26 Flockes Idee | `2c1ec4ae-fb6a-402b-9acc-d3fa95a6adf5` | ✅ fertig |
| 27 Die Worte (Stern bleibt dunkel) | `478b4d32-41ce-492e-94d2-ddbb5d8faa87` | ✅ fertig |
| 28 Der Stern leuchtet! | `bfd4fbf9-12a8-4fb7-916c-5a2a08b18a8c` | ✅ fertig |
| 29 Lichtkugel fürs Hausfoto (Kamera fest) | `2a522e28-0d5a-449e-8ae8-12fce563d55c` | ✅ fertig |
| 29b Ersatz ohne Hausfoto: Kleinstadt im Sternenlicht | `5b591015-c8d4-44cf-9f75-88d48db50f31` | ✅ fertig |
| 30 Werkstatt (Herzenswunsch) | `5b0b6b01-6162-4a7b-bf43-50dfcc7435be` | ✅ fertig |
| 31 Werkbank von oben (Kamera fest) | `cbdb589f-758e-423d-ac0b-ff3f36029dfc` | ✅ fertig |
| 32 Flocke schreibt (leerer Anhänger am Ende) | `497a567a-f48f-498c-b7d7-0ff75b2cef5a` | ✅ fertig |
| 33 Funkel darf nach vorn | `16eaca66-48d2-47b6-9699-ad78f56cb5ed` | ✅ fertig |
| 34 Abschied am Schlitten | `67773459-a076-464d-85d0-40a7907e7dd7` | ✅ fertig |
| 35 Abflug (Rentiere vor dem Schlitten) | `cdcb52bd-c85d-4650-aab1-4b356fd3f89e` | ✅ fertig |
| 36 Vor dem Mond | `90f87be9-5706-48c5-9b52-240a6c1f2bf0` | ✅ fertig |
| 37 Abspann-Himmel (Kamera fest) | `56c6bdea-206d-43d9-a26a-d3faa3cf4d3c` | ✅ fertig |
| 38 Flocke im Sack | `d22dc7f8-4a9d-4185-a559-d605e710321c` | ✅ fertig |

**Alle Szenen sind fertig.** Reihenfolge in Akt 3: 23 → 24a → 24 → 25 → 26 … Rohschnitt ohne Stimme, Musik und Fotos: etwa 4 Minuten 47 Sekunden.

**Tipp aus Akt 1:** Mit den Eulen-Vorlagebildern blockiert der Higgsfield-Filter fälschlich die Szene („nsfw“).
Die Eule deshalb nur per Text beschreiben. Bei Flocke immer „live-action, real child actor, not animated“ dazuschreiben, sonst wird er zur Trickfigur.
Blockierte Versuche kosten keine Credits.

## Filmmusik (ElevenLabs Music über Higgsfield, ohne Gesang) – nur Reserve

*Wird derzeit nicht verwendet: Der Originalton der Clips klang besser.* Ein eigenes Stück pro Akt. Es beginnt mit dem Akt und wird am Aktende ausgeblendet. Unter der Stimme läuft es leiser.

| Akt | Stimmung | Higgsfield-ID |
|---|---|---|
| Prolog | Glöckchen, dann großes, zauberhaftes Orchester | `ad101a46-5184-4620-8329-038231b5aa9c` |
| Akt 1 | verspielt, tollpatschig (Flocke) | `e18b9742-ea8c-494d-9859-23f51c7f97b3` |
| Akt 2 | warm, gemütlich am Kamin | `a9c5a25f-9f70-4424-9a39-322886fafeff` |
| Akt 3 | sanft-geheimnisvoll, dann triumphal (Stern leuchtet) | `b3255a35-0700-4885-907e-3d074dda66a3` |
| Akt 4 + Finale | fröhlich, dann großer Flug, sanftes Ende | `e8aefd81-1143-44e1-9413-2665931cd496` |

## Übergänge

- **Ton:** Wir verwenden den Originalton der Videoclips (Musik und Geräusche, die das Videomodell selbst erzeugt). Der hat am besten gefallen. Unter der Stimme wird er leiser gedreht.

- Innerhalb eines Akts: weiche Überblendung (1 Sekunde)
- Zwischen den Akten: kurz durch Schwarz abblenden (1,4 Sekunden)
- Witz-Momente (Plätzchenklau, „Ertappt!“, Alarm): schneller Schnitt
- Anfang aus Schwarz einblenden, Ende in Schwarz ausblenden; die Szene „Flocke im Sack“ kommt nach kurzem Schwarz
