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
