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
