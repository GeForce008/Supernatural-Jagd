# SUPERNATURAL – Die Jagd (Fan-Browsergame)

**Inoffizielles Fanprojekt für Sanny** – ohne Verbindung zu den Rechteinhabern der Serie.
Keine Serienbilder, keine Logos, keine Originalmusik, keine Schauspieler-Gesichter.
Alle Texte, Figuren, Sounds und das Spieldesign sind eigene Werke. Texturen: Poly Haven (CC0).

## Spielen

GitHub Pages: https://geforce008.github.io/Supernatural-Jagd/

Läuft auf dem Handy (Android/iOS, Touch) und am PC (WASD + Maus). Kein Download, keine Anmeldung.
Spielstand (gelöste Fälle, XP, Jäger, Grafik) wird nur lokal im Browser gespeichert (`localStorage`).

## Inhalt

- **Alle 15 Staffeln, alle 327 Folgen** als spielbare Fälle: Kampagne Folge für Folge
  plus freies Fall-Archiv mit Suche (z. B. „Baby“, „Swan Song“, `S05E22`).
  Ort, Kreatur, Hinweise, Schwäche und Schwierigkeit werden deterministisch aus
  Staffel/Folge/Titel abgeleitet – jede Folge spielt sich anders, aber gleich bei jedem Start.
- **79 Charaktere** im Archiv (Rolle, Staffeln, Fähigkeit, eigene Beschreibungen),
  **15 davon spielbar** (Sam, Dean, Castiel, Bobby, Jack, Crowley, Rowena, Charlie,
  Jody, Donna, Mary, Gabriel, Garth, Eileen, Claire) mit eigenen Werten.
- **Kernloop:** Fall wählen → nächtliche 3D-Umgebung erkunden (Motel, Friedhof, Wald,
  verlassenes Haus, Kleinstadt, Scheune) → 3 Spuren mit EMF-Gerät finden →
  Kreatur erkennen → richtige Waffe wählen (Salzflinte, Eisen, Silberklinge, Weihwasser,
  Teufelsfalle, Exorzismus, Holzpflock, Feuer, Engelklinge) → vertreiben → XP & nächster Fall.
- Begleiter-Bruder mit eigener Taschenlampe, 12 Kreatur-Typen (Geist, Dämon, Vampir,
  Werwolf, Hexe, Wendigo, Gestaltwandler, Trickster, gefallener Engel, Höllenfürst,
  Wiedergänger, Dschinn).

## Grafik & Technik

- Three.js / WebGL, PBR-Texturen **1024×1024** (Diffuse + Normal + Roughness,
  Poly Haven CC0, siehe `assets/textures/LIZENZEN.md`), ACES-Tonemapping,
  dynamische Schatten, Nebel, Regen, nasse Straße mit Pfützen-Reflexionen,
  Straßenlaternen, Mondlicht, beleuchtete Fenster, Taschenlampe als Spotlight.
- **Keine Auto-Qualität:** Grafikstufe (Hoch/Mittel/Niedrig) wird manuell gewählt,
  Standard ist Hoch, das Bild wird nie heimlich unscharf gemacht.
- Instancing für Bäume/Grabsteine/Felsen hält die Draw Calls niedrig.
- Sound wird per WebAudio synthetisiert (eigene Sounds, abschaltbar), keine Musikdateien.
- Texturen liegen als JPG unter `assets/textures/`; zusätzlich als Base64-Text unter
  `assets/textures-b64/` (identische Bilder), weil der Upload-Weg ins Repo nur
  Textdateien überträgt. Der Loader erkennt automatisch, welche Form vorliegt.

## Steuerung

| Aktion | Handy | PC |
|---|---|---|
| Laufen | Linker Joystick | WASD / Pfeile |
| Schauen | Rechts wischen | Maus (Klick ins Spiel) |
| Schießen | SCHUSS-Button | Klick / Leertaste |
| Spur untersuchen | AKTION | E |
| Waffe wechseln | WAFFE | Q |
| Taschenlampe | LICHT | F |
| Rennen | RENNEN | Shift |
| Pause/Menü | ☰ | Esc |

## Datenquellen & Lizenzen

- Episoden-Fakten (Staffel/Folge/Titel/Erstausstrahlung): **TVMaze API** (Show-ID 19),
  abgerufen 2026-12-27, 327 reguläre Folgen verifiziert – siehe `data/QUELLEN.md`.
  Es wurden keine Zusammenfassungstexte oder Bilder übernommen.
- Charakter-Beschreibungen: eigene Worte, keine Wiki-Texte.
- Texturen: Poly Haven, CC0 – `assets/textures/LIZENZEN.md`.
- Three.js r160: MIT – `vendor/THREE-LICENSE.txt`.

## Für die zweite KI / Weiterbau

Siehe `KI-ANLEITUNG.md` (Architektur, Dateien, Regeln), `CHANGELOG.md` und `ROADMAP.md`.

Version: **1.0.0**
