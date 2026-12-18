# Weihnachtsmann-Video – Anleitung

## Wo ändere ich was?

| Was | Datei |
|---|---|
| Alle Auswahlmöglichkeiten und Texte des Weihnachtsmanns | `src/config/optionen.ts` |
| Überschrift und Text der Startseite | `src/app/page.tsx` |
| Farben und Design | `src/app/globals.css` (ganz oben) |
| Datenschutzerklärung | `src/app/datenschutz/page.tsx` |
| Impressum | `src/app/impressum/page.tsx` |
| AGB und Widerrufsbelehrung | `src/app/agb/page.tsx`, `src/app/widerruf/page.tsx` |
| Preise (Normal-, Streich-, Geschwisterpreis) | `src/config/preise.ts` |

Kleine Textänderungen kannst du direkt auf github.com machen: Datei öffnen, Stift-Symbol anklicken, ändern, „Commit changes“ drücken.

## Lokal testen (auf deinem Computer)

**Einmalig vorbereiten:**
1. Node.js installieren: https://nodejs.org → die Version mit „LTS“ herunterladen und installieren.
2. GitHub Desktop installieren: https://desktop.github.com → anmelden → „Clone a repository“ → `Weihnachtsvideo` auswählen.
3. In GitHub Desktop oben den Branch `claude/eager-noether-5nlv3u` auswählen.

**Jedes Mal zum Testen:**
1. In GitHub Desktop: „Repository“ → „Open in Terminal“ (Mac) bzw. „Open in Command Prompt“ (Windows).
2. Beim ersten Mal eintippen: `npm install` (Enter, warten).
3. Dann: `npm run dev` (Enter).
4. Im Browser öffnen: http://localhost:3000
5. Beenden: im Terminal `Strg + C` drücken.

Abgeschickte Testbestellungen landen im Ordner `lokale-bestellungen` (Angaben + Fotos).
Dieser Ordner wird nie hochgeladen.

**Auf dem Handy testen (gleiches WLAN):** Statt `npm run dev` den Befehl `npm run dev -- -H 0.0.0.0` nehmen,
dann auf dem Handy `http://<IP-deines-Computers>:3000` öffnen.

## ElevenLabs einrichten (Weihnachtsmann-Stimme)

Ohne ElevenLabs funktioniert der „Anhören“-Knopf im **Testmodus** mit der Computerstimme des Browsers.
Für die echte Stimme:

1. Konto anlegen auf https://elevenlabs.io
2. **Stimme aussuchen:** Links „Voices“ → „Explore“ (Voice Library). Suche z. B. nach „Santa“, „German old man“
   oder „deep warm German“. Mit „Add to my voices“ übernehmen.
3. **Voice-ID kopieren:** In „My Voices“ bei der Stimme auf „…“ → „Copy voice ID“.
4. **API-Schlüssel erstellen:** Links unten auf dein Profil → „API Keys“ → „Create API Key“ → kopieren.
   (Der Schlüssel wird nur einmal angezeigt.)
5. Im Projektordner die Datei `.env.example` kopieren und die Kopie `.env.local` nennen.
6. `.env.local` mit einem Texteditor öffnen und eintragen:
   ```
   ELEVENLABS_API_KEY=hier-dein-schlüssel
   ELEVENLABS_VOICE_ID=hier-die-voice-id
   ```
7. Website neu starten (`Strg + C`, dann wieder `npm run dev`).

**Wichtig:** `.env.local` wird nie zu GitHub hochgeladen. Den Schlüssel bitte niemandem schicken, auch nicht im Chat.
Später auf Vercel trägst du dieselben zwei Werte unter „Settings → Environment Variables“ ein.

**Kosten:** Eine Hörprobe hat ca. 70 Zeichen. Mit dem kostenlosen Tarif (ca. 10.000 Zeichen/Monat) sind das
ca. 140 Hörproben (mit dem Modell Turbo/Flash oft doppelt so viele). Derselbe Name wird nur einmal erzeugt. Pro Besucher sind höchstens 20 Hörproben in 10 Minuten möglich.

## Supabase einrichten (Datenbank + Fotospeicher)

1. Konto anlegen auf https://supabase.com → „Start your project“.
2. „New project“: Name z. B. `weihnachtsvideo`, ein sicheres Datenbank-Passwort (gut aufheben),
   **Region: Central EU (Frankfurt)**. Auf „Create new project“ klicken, 1–2 Minuten warten.
3. **Tabelle und Fotospeicher anlegen:** Links auf **„SQL Editor“** → „New query“ →
   den kompletten Inhalt der Datei `supabase/einrichtung.sql` hineinkopieren → **„Run“**.
   Es sollte „Success. No rows returned“ erscheinen.
4. **Adresse kopieren:** Links unten **„Project Settings“** (Zahnrad) → **„Data API“** → **„Project URL“**
   (sieht aus wie `https://abcdefgh.supabase.co`). Alternativ oben auf „Connect“ klicken.
5. **Geheimen Schlüssel kopieren:** „Project Settings“ → **„API Keys“** → bei **„Secret keys“** den Schlüssel
   anzeigen und kopieren (beginnt mit `sb_secret_…`). Bei älteren Projekten heißt er `service_role`.
   ⚠️ Niemals den „publishable“/„anon“-Schlüssel nehmen – und den geheimen Schlüssel nie weitergeben.
6. In `.env.local` eintragen:
   ```
   SUPABASE_URL=https://abcdefgh.supabase.co
   SUPABASE_SECRET_KEY=sb_secret_...
   ```

## Creatomate einrichten (Videoschnitt)

1. Konto anlegen auf https://creatomate.com (kostenlose Testphase).
2. **API-Schlüssel kopieren:** Im Dashboard auf **„Project Settings“** bzw. das Zahnrad → Bereich **„API Key“**.
3. In `.env.local` eintragen:
   ```
   CREATOMATE_API_KEY=dein-schlüssel
   ```
4. Website neu starten (`Strg + C`, dann `npm run dev`).

## Testvideo erstellen

1. Formular auf http://localhost:3000 ausfüllen und abschicken.
2. Du landest auf der Seite „Die Wichtel arbeiten…“. Nach 1–2 Minuten erscheint dort das Video.
3. Im Terminal siehst du: `🎬 Video für … wird erstellt` und danach `✅ Video fertig`.
   Bei Problemen steht dort eine Zeile mit `❌` und dem Grund.
4. In Supabase siehst du die Bestellung unter **„Table Editor“ → „bestellungen“** und die Fotos unter **„Storage“ → „fotos“**.
5. In Creatomate siehst du alle Videos unter **„Renders“** bzw. „Projects“ → „Renders“.

Damit das Video den echten Film zeigt, müssen die Filmszenen einmal hochgeladen sein
(siehe „Schritt 6: Der Film“ weiter unten).

## Schritt 3: Stimme, goldenes Buch, Musik

**Einmalig in Supabase ausführen** (SQL Editor → New query → Run):
```sql
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('audio', 'audio', false, 10485760, array['audio/mpeg'])
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('vorlagen', 'vorlagen', true)
on conflict (id) do nothing;
```
- `audio` (privat): die gesprochenen Texte – enthalten den Namen des Kindes.
- `vorlagen` (öffentlich): deine Musik und später die Weihnachtsmann-Clips. **Nie Kundendaten hineinlegen!**

**Hintergrundmusik:** Wird für den Film nicht mehr gebraucht. Die Filmszenen haben ihre eigene Musik
und Geräusche. Nur falls du doch eine zusätzliche Musik willst:
1. Lizenzfreie Musik suchen, z. B. https://pixabay.com/music/ → Suche „christmas“ oder „christmas calm“.
   Ruhige Instrumentalstücke ohne Gesang passen am besten unter die Stimme.
2. MP3 herunterladen.
3. Supabase → **Storage** → Bucket **vorlagen** → **Upload file**.
4. Auf die hochgeladene Datei klicken → **„Get URL“** → Adresse kopieren.
5. In `src/config/video.ts` bei `musik` → `url: ""` die Adresse zwischen die Anführungszeichen setzen.

**Weitere Einstellungen** in `src/config/video.ts`: Lautstärke der Musik, Pausen zwischen den Sätzen,
Untertitel an/aus.

**ElevenLabs-Verbrauch:** Ein ganzes Video (der Film mit Erzählung) hat ca. 1.800–2.200 Zeichen.
Kostenloser Tarif ≈ 5 Videos/Monat, Starter ≈ 15 Videos, Creator ≈ 50 Videos, Pro ≈ 250 Videos.
Wie viel ein Video verbraucht hat, steht nach jeder Bestellung im Terminal (🎙️).

## Schritt 4: E-Mail und automatisches Löschen

**1. In Supabase ausführen** (SQL Editor → New query → Run):
```sql
alter table public.bestellungen add column if not exists video_pfad text;
alter table public.bestellungen add column if not exists email_gesendet_am timestamptz;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('videos', 'videos', false, 52428800, array['video/mp4'])
on conflict (id) do nothing;

notify pgrst, 'reload schema';
```

**2. Resend-Konto anlegen** (E-Mail-Versand):
1. https://resend.com → „Sign up“ (am besten mit der E-Mail-Adresse, an die du Testmails bekommen willst).
2. Links **„API Keys“** → **„Create API Key“** → Name `Weihnachtsvideo`, Permission **„Sending access“** → „Add“.
3. Schlüssel kopieren (beginnt mit `re_`) und in `.env.local` eintragen:
   ```
   RESEND_API_KEY=re_...
   ```

⚠️ **Wichtig zum Testen:** Solange du keine eigene Domain bei Resend bestätigt hast, verschickt Resend
E-Mails **nur an deine eigene Resend-Adresse**. Gib beim Testen im Formular also genau diese Adresse ein.
Für echte Kunden brauchst du später eine eigene Domain (z. B. weihnachtsmann-video.de) – das richten wir beim
Veröffentlichen ein.

**3. Testen:** Bestellung abschicken → im Terminal erscheinen nacheinander 🎙️, 🎬, ✅ und 📧.
Die E-Mail kommt an, der Link darin öffnet die Videoseite. (Spam-Ordner prüfen!)

**4. Löschen testen:**
1. Supabase → **Table Editor** → **bestellungen** → bei einer Testbestellung in der Spalte `loeschen_am`
   ein Datum in der Vergangenheit eintragen (z. B. gestern) → speichern.
2. Im Browser öffnen: http://localhost:3000/api/wartung
3. Es erscheint z. B. `{"ok":true,"geloescht":1,...}`. Die Bestellung ist aus der Tabelle verschwunden,
   und unter **Storage** sind Fotos und Video dieser Bestellung gelöscht.

Online (auf Vercel) läuft diese Wartung später **jede Nacht automatisch** um ca. 3:17 Uhr (siehe `vercel.json`).

## Online stellen (Vercel)

### A. Hauptzweig auf GitHub einstellen (einmalig)
1. https://github.com/babaschreiben-boop/Weihnachtsvideo → oben **„Settings“** → links **„General“**
   (ganz oben) → Abschnitt **„Default branch“** → auf die Pfeile ⇄ klicken → **main** wählen → **„Update“** → bestätigen.

> **Regel ab jetzt:** Was auf `main` liegt, ist online. Claude arbeitet auf `claude/eager-noether-5nlv3u`
> und überträgt Änderungen nur nach deinem Okay auf `main`.

### B. Vercel-Konto und Projekt
1. https://vercel.com/signup → **„Continue with GitHub“** → Tarif **Hobby** (zum Testen kostenlos).
2. **„Add New…“ → „Project“** → bei „Import Git Repository“ **Weihnachtsvideo** → **„Import“**.
   (Erscheint es nicht: „Adjust GitHub App Permissions“ → Zugriff auf das Repository erlauben.)
3. „Framework Preset“ sollte automatisch **Next.js** sein. Nichts weiter ändern.
4. **„Environment Variables“** aufklappen. Tipp: Den **kompletten Inhalt deiner `.env.local`** kopieren und
   in das erste Feld („Key“) einfügen – Vercel verteilt die Zeilen automatisch.
5. **„Deploy“** klicken und 1–2 Minuten warten. 🎉
6. Oben steht jetzt deine Adresse, z. B. `https://weihnachtsvideo-abc.vercel.app`.

### C. Drei zusätzliche Einstellungen
1. **Zwei Zufallswörter erzeugen:** Im Terminal (nicht während `npm run dev` läuft, oder ein zweites Fenster öffnen):
   ```
   openssl rand -hex 32
   ```
   zweimal ausführen → ergibt zwei lange Zeichenketten. (Windows ohne openssl: ein Passwort-Generator mit
   40+ Zeichen, nur Buchstaben und Zahlen, geht genauso.)
2. Vercel → dein Projekt → **„Settings“ → „Environment Variables“** → diese drei hinzufügen:
   ```
   SEITEN_URL=https://weihnachtsvideo-abc.vercel.app      (deine Adresse aus B.6, ohne / am Ende)
   CREATOMATE_WEBHOOK_TOKEN=erstes-zufallswort
   CRON_SECRET=zweites-zufallswort
   ```
3. **„Deployments“** → beim obersten Eintrag auf **„⋯“ → „Redeploy“** → bestätigen.
   (Einstellungen wirken erst nach einem neuen Deployment.)

### D. Online testen
1. Deine Vercel-Adresse auf dem Handy öffnen und eine Bestellung abschicken (mit deiner Resend-E-Mail-Adresse).
2. Diesmal kannst du die Seite **schließen** – das Video wird trotzdem fertig und die E-Mail kommt.
3. Bei Problemen: Vercel → Projekt → **„Logs“**. Dort stehen dieselben Meldungen (🎙️ 🎬 ✅ 📧 ❌) wie im Terminal.

**Hinweis:** Änderungen an `.env.local` wirken nur auf deinem Computer. Online müssen sie unter
Settings → Environment Variables geändert werden (danach „Redeploy“).

## Schritt 5: Bezahlung mit Stripe

Ab jetzt startet das Video erst, **nachdem** bezahlt wurde. Ablauf für die Eltern:
Formular → „Zahlungspflichtig bestellen – 14,90 €“ → Bezahlseite von Stripe (Karte, Apple Pay, Google Pay, Rabattcode) → zurück auf die Videoseite → Video wird erstellt.

Preise änderst du in **`src/config/preise.ts`** (Normalpreis, durchgestrichener Preis, Geschwisterpreis, wie viele Tage der Geschwisterpreis gilt).

### A. Datenbank ergänzen (einmalig)
Supabase → **SQL Editor** → den Block **„ERGÄNZUNG FÜR SCHRITT 5“** ganz unten aus `supabase/einrichtung.sql` einfügen → **Run**.

### B. Test-Schlüssel holen
1. https://dashboard.stripe.com anmelden.
2. Oben rechts den Schalter **„Testmodus“** (bzw. „Sandbox“) einschalten. Im Testmodus fließt kein echtes Geld.
3. **Entwickler** (Developers) → **API-Schlüssel** → bei **„Geheimer Schlüssel“** auf „Anzeigen“ klicken. Er beginnt mit `sk_test_`.
4. In `.env.local` eintragen: `STRIPE_SECRET_KEY=sk_test_...` (nicht in den Chat kopieren!) und `npm run dev` neu starten.

### C. Lokal testen
1. http://localhost:3000 öffnen – über dem Formular steht jetzt ~~19,90 €~~ **14,90 €**.
2. Formular ausfüllen, bestellen → du landest auf der Stripe-Bezahlseite.
3. Testkarte: **4242 4242 4242 4242**, Ablaufdatum irgendein Datum in der Zukunft (z. B. 12/30), Prüfnummer **123**, beliebiger Name.
4. Nach „Bezahlen“ kommst du zurück → „Zahlung wird bestätigt…“ → das Video wird wie gewohnt erstellt.
5. Abbruch testen: auf der Stripe-Seite oben links auf „Zurück“ → die Seite zeigt „Jetzt bezahlen“.
6. Im Stripe-Dashboard unter **Zahlungen** siehst du die Testzahlung.

### D. Rabattcodes anlegen
Stripe → **Produktkatalog** → **Gutscheine** (Coupons) → **Gutschein erstellen** (z. B. 20 % oder 3 € Rabatt) →
im Gutschein **„Promotion-Code hinzufügen“** → Code eingeben, z. B. `WEIHNACHTEN20`.
Den Code können Eltern auf der Bezahlseite unter „Rabattcode hinzufügen“ eingeben.
Wichtig: Codes, die du im Testmodus anlegst, gelten nur im Testmodus – für echte Zahlungen später im Live-Modus noch einmal anlegen.

### E. Geschwisterpreis
Ist ein Video fertig, steht auf der Videoseite „Noch ein Kind in der Familie? … nur 9,90 €“.
Der Knopf öffnet das Formular mit dem Geschwisterpreis (30 Tage lang gültig).

### F. Online (Vercel)
1. Vercel → Projekt → **Settings → Environment Variables** → `STRIPE_SECRET_KEY` hinzufügen.
2. Stripe → **Entwickler → Webhooks** → **Endpunkt hinzufügen**:
   - URL: `https://www.post-vom-nordpol.de/api/stripe-webhook`
   - Ereignisse: `checkout.session.completed` und `checkout.session.async_payment_succeeded`
3. Nach dem Speichern bei **„Signaturgeheimnis“** auf „Anzeigen“ → beginnt mit `whsec_` → in Vercel als `STRIPE_WEBHOOK_SECRET` eintragen.
4. Vercel → **Deployments** → beim neuesten auf **⋯ → Redeploy**.

> Ohne `STRIPE_SECRET_KEY` sind Bestellungen online **gesperrt** (damit niemand kostenlos Videos bekommt). Lokal ist das Video ohne Schlüssel weiterhin kostenlos zum Testen.

### G. Echte Zahlungen (erst ganz am Ende)
Bevor du live gehst: Impressum, Datenschutz, **AGB** und **Widerrufsbelehrung** mit deinen echten Angaben füllen (am besten prüfen lassen).
Dann in Stripe den Testmodus ausschalten, Konto vollständig verifizieren (Bankkonto, Ausweis), den **Live**-Schlüssel `sk_live_...` und einen **Live**-Webhook anlegen und beide in Vercel ersetzen.

## Schritt 6: Der Film „{name} und der Weihnachtsstern“

Jedes Video ist jetzt der ca. 5-minütige Weihnachtsfilm. Bei jeder Bestellung werden automatisch
die Stimme des Weihnachtsmanns, der Name, das Alter und die Fotos an die richtigen Stellen gesetzt.

| Was | Wo im Film |
|---|---|
| Name | als Filmtitel über dem Dorf, im goldenen Buch, auf dem Geschenkanhänger, im Abspann |
| Foto des Kindes + Alter | im goldenen Buch (ovaler Rahmen) |
| Foto der bestellenden Person | als Sofortbild neben dem Brief |
| Familienfoto | im Bilderrahmen auf dem Kaminsims (Szene fehlt ohne Foto) |
| Foto vom Zuhause | im leuchtenden Weihnachtsstern (ohne Foto: andere Szene) |
| Brief/Geschenk-Foto | als Sofortbild auf der Werkbank (Szene fehlt ohne Foto) |

**Einmalig: Filmszenen hochladen** (auf deinem Mac, im Terminal im Projektordner):
```
git pull
npm install
npm run film-hochladen
```
Das lädt alle 40 Szenen (zusammen ca. 400 MB) von Higgsfield, bringt ihren Ton auf die gleiche
Lautstärke und legt sie in Supabase unter **Storage → vorlagen → film**. Dauert je nach Internet 5–15 Minuten. Am Ende steht „🎉 Fertig!“.
Bricht es ab, einfach den Befehl noch einmal starten: Schon hochgeladene Szenen werden übersprungen.

**Testen:** Danach wie gewohnt eine Testbestellung machen (lokal oder online). Nach ca. 5–10 Minuten
ist der Film fertig.

**Ändern:**
- Erzählsätze des Weihnachtsmanns: `src/config/optionen.ts` (Bereich `erzaehlung`)
- Reihenfolge, Übergänge, welcher Satz zu welcher Szene gehört: `src/config/film.ts`
- Lautstärke des Originaltons unter der Stimme: `src/config/film.ts` → `clipLautstaerke`
- In Szenen, in denen man das Gesicht des Weihnachtsmanns von vorne sieht (Szene 9 und 22), spricht er
  nicht, denn sein Mund bewegt sich in den Clips nicht. Das regelt `sprechfreiAb` in `src/config/film.ts`.
- Spricht der Weihnachtsmann länger als eine Szene dauert, bleibt das letzte Bild stehen und es wird
  ganz langsam herangezoomt (Standbilder in `film/standbilder/`).

**Bildqualität:** Creatomate liefert im Test-/kleinen Tarif nur eine verkleinerte Fassung (480×270).
Für die volle HD-Qualität (1280×720) brauchst du einen bezahlten Creatomate-Tarif.
Ein Film ist ca. 5 Minuten lang. Prüfe im Creatomate-Tarif, wie viele Minuten pro Monat enthalten sind.
