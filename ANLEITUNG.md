# Weihnachtsmann-Video – Anleitung

## Wo ändere ich was?

| Was | Datei |
|---|---|
| Alle Auswahlmöglichkeiten und Texte des Weihnachtsmanns | `src/config/optionen.ts` |
| Überschrift und Text der Startseite | `src/app/page.tsx` |
| Farben und Design | `src/app/globals.css` (ganz oben) |
| Datenschutzerklärung | `src/app/datenschutz/page.tsx` |
| Impressum | `src/app/impressum/page.tsx` |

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

Solange noch keine echten Weihnachtsmann-Clips eingetragen sind, zeigt das Video einen grünen Platzhalter
mit Untertiteln. Die Clips trägst du später in `src/config/video.ts` ein.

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

**Hintergrundmusik eintragen:**
1. Lizenzfreie Musik suchen, z. B. https://pixabay.com/music/ → Suche „christmas“ oder „christmas calm“.
   Ruhige Instrumentalstücke ohne Gesang passen am besten unter die Stimme.
2. MP3 herunterladen.
3. Supabase → **Storage** → Bucket **vorlagen** → **Upload file**.
4. Auf die hochgeladene Datei klicken → **„Get URL“** → Adresse kopieren.
5. In `src/config/video.ts` bei `musik` → `url: ""` die Adresse zwischen die Anführungszeichen setzen.

**Weitere Einstellungen** in `src/config/video.ts`: Lautstärke der Musik, Pausen zwischen den Sätzen,
Untertitel an/aus.

**ElevenLabs-Verbrauch:** Ein ganzes Video hat ca. 800–1.200 Zeichen.
Kostenloser Tarif ≈ 10 Videos/Monat, Starter ≈ 30 Videos, Creator ≈ 100 Videos.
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
