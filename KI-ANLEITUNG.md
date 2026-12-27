# KI-Anleitung – Supernatural-Jagd (Stand v1.0.0, 2026-12-27)

Für Ronny (GeForce008) und jede zweite KI, die hier weiterbaut. Erst lesen, dann ändern.

## Was das ist
Inoffizielles Supernatural-Fan-Browsergame für Sanny. Statische Seite, kein Build-Schritt,
GitHub Pages aus `main` (Root). Handy zuerst (Touch), PC zusätzlich (WASD/Maus).

## Dateien
- `index.html` – UI (Menü, Archiv, Charaktere, HUD, Touch-Buttons), CSS inline.
- `src/main.js` – Spielsteuerung, Eingabe (Touch-Joystick/Blick, Tastatur/Maus, Pointer Lock),
  Kampf, EMF, Begleiter-KI, Monster-KI, Sound (WebAudio, synthetisiert), Save (`localStorage`, Key `spn-jagd-save`).
- `src/world.js` – 3D-Welt (Three.js): 6 Ortsvarianten, PBR-Materialien, Instancing,
  Kollisionen (Kreise), Regen, Mond/Sterne, Wagen, Figuren (`makeFigure`), Spur-Marker.
- `src/data.js` – Waffen, 12 Monster, 6 Orte, deterministischer Fall-Generator
  (`caseForEpisode`: Seed aus Folgen-ID+Titel), Jäger-Werte.
- `data/episodes.json` – 327 Folgen, 15 Staffeln (Fakten von TVMaze, siehe `data/QUELLEN.md`).
- `data/characters.json` – 79 Charaktere, 15 spielbar, eigene deutsche Beschreibungen.
- `assets/textures/*.jpg` – 10 PBR-Sets à Diffuse/Normal/Roughness, 1024², Poly Haven CC0
  (Lizenzen: `assets/textures/LIZENZEN.md`). JPGs sind für Handy-Ladezeit qualitätsoptimiert
  (Auflösung bleibt 1024).
- `assets/textures-b64/*.txt` – dieselben JPGs als Base64-Text, weil der GitHub-Upload
  über den MCP-Connector nur UTF-8-Text überträgt (keine Binärdateien).
  Der Loader in `world.js` prüft per HEAD, ob JPGs da sind, sonst Base64. **Beide Formen
  bei Texturänderungen synchron halten** (Skript: Base64 aus JPG neu erzeugen).
- `vendor/three.module.js` – Three.js r160 (MIT, `vendor/THREE-LICENSE.txt`), per Importmap.
- `tests/` bzw. Playwright-Test: Handy-Viewport, Archiv, Charaktere, kompletter Fall
  (Spuren → falsche/richtige Waffe → Sieg) mit Screenshots.

## Harte Regeln (Ronny)
1. Keine 0815-Lösung, moderne Grafik, **keine Auto-Qualität**, Bild nie heimlich unscharf.
   Texturen bleiben 1024. Grafikstufen nur manuell (Standard Hoch).
2. Handy muss wirklich spielbar sein (große Touch-Buttons, Joystick links, Blick rechts).
   Desktop zusätzlich, nie statt Handy.
3. Recht/Assets: **keine** Serien-Stills, Logos, Musik, Schauspieler-Gesichter oder
   kopierte Wiki-Texte ins öffentliche Repo. Nur eigene Texte + CC0/permissive Assets
   mit Lizenz-Eintrag. Poliigon-Free ist verboten (keine Redistribution).
4. Keine Secrets/API-Keys im Repo. Secret-Check vor jedem Push
   (`git diff --cached --name-only` + Muster `.env*`, `*.pem/*.key`, `sk-`, `ghp_`, Tokens).
5. Vor „fertig“: zweimal prüfen – (1) funktional aus Nutzersicht (Playwright, Handy-Viewport,
   kompletter Fall, Screenshots selbst ansehen, Konsole fehlerfrei), (2) Punkt für Punkt
   gegen den Auftrag. Fehler fixen und erneut prüfen.
6. Version im Spiel sichtbar (Menü-Fußzeile + `VERSION` in `src/main.js`), bei jeder
   Änderung erhöhen und in `CHANGELOG.md` eintragen.
7. Ehrlich bleiben: 327 Folgen = 327 generierte Fälle aus Episodendaten, nicht 327
   handgebaute Levels. „Ultra realistisch“ heißt im mobilen Browser: PBR-Fototexturen,
   echtes Licht/Schatten/Nebel – keine AAA-Fotorealistik. So auch kommunizieren.

## Fall-Generator (wichtig)
Deterministisch: gleicher Seed → gleicher Fall auf jedem Gerät. Monster-Pool nach Ära
(früh Geister/Monster, Mitte Dämonen/Engel, spät Höllenfürsten). Achtung Falle:
`rnd()` nie innerhalb von `Array.find`-Callbacks aufrufen (Index wechselt pro Vergleich) –
genau dieser Bug hat in v0.9 109 Fälle kaputt gemacht. Nach Änderungen an `data.js`
alle 327 Fälle per Node durchgenerieren und zählen.

## Test-Haken
`window.__spn` (nur im laufenden Fall) + `window.__spnReady` für Playwright-Bots:
State, Spuren, Monster, Waffe, HP, Position, FPS, Draw Calls, Teleports.
Nicht entfernen, ohne die Tests anzupassen.
