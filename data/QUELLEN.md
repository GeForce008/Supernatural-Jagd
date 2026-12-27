# Quellen – Episodendatenbank Supernatural

## Quelle
- **TVMaze API**, Show „Supernatural“, TVMaze-Show-ID **19**
- Episoden-Endpunkt: https://api.tvmaze.com/shows/19/episodes
- Kontroll-Endpunkt mit Specials: https://api.tvmaze.com/shows/19/episodes?specials=1
- Abrufdatum: **2026-12-27** (HTTP 200, `application/json` auf beiden Endpunkten)

## Übernommene Fakten (und nur diese)
Aus jedem Episoden-Datensatz wurden ausschließlich faktische Angaben übernommen:
`season`, `number`, `name` (Originaltitel), `airdate`. Daraus abgeleitet:
`id` (`S01E01`-Format) und `year` (aus `airdate`).

**Nicht übernommen:** keine Summary-/Beschreibungstexte, keine Bilder,
keine Schauspieler-Fotos, keine Bewertungen, keine Links. Die Datei
`episodes.json` enthält pro Folge exakt die Felder
`{id, season, episode, title, airdate, year}`.

## Lizenz-/Faktenhinweis
Episodentitel, Staffel-/Folgennummern und Erstausstrahlungsdaten sind
reine Fakten. Die TVMaze-API wird öffentlich und ohne Schlüssel
bereitgestellt; ihre Nutzungsbedingungen verlangen bei Verwendung der
Daten eine Namensnennung von TVMaze als Quelle (Attribution) – diese
Datei ist diese Nennung und sollte mit den Daten mitgeführt werden.
Für ein nicht-kommerzielles Fan-Projekt ohne übernommene Texte/Bilder
ist das der vorgesehene Weg; bei kommerzieller Nutzung wären die
aktuellen TVMaze-Bedingungen (https://www.tvmaze.com/api) erneut zu prüfen.

## Zählung
Gesamt: **327 reguläre Folgen in 15 Staffeln**

| Staffel | Folgen |
|--------:|-------:|
| 1 | 22 |
| 2 | 22 |
| 3 | 16 |
| 4 | 22 |
| 5 | 22 |
| 6 | 22 |
| 7 | 23 |
| 8 | 23 |
| 9 | 23 |
| 10 | 23 |
| 11 | 23 |
| 12 | 23 |
| 13 | 23 |
| 14 | 20 |
| 15 | 20 |
| **Summe** | **327** |

Erste Folge: S01E01 „Pilot“ (2005-09-13) ·
Letzte Folge: S15E20 „Carry On“ (2020-11-19)

## Specials (ausgeschlossen)
Der Standard-Endpunkt liefert nur reguläre Folgen (327 × `type: "regular"`).
Der Kontrollabruf mit `?specials=1` liefert 329 Einträge; die 2 zusätzlichen
sind `type: "insignificant_special"` ohne Folgennummer und wurden **nicht**
in `episodes.json` aufgenommen:
- Staffel 10: „A Very Special Supernatural Special“
- Staffel 15: „The Long Road Home“

## Verifikationsmethode
1. Abruf beider Endpunkte (mit/ohne Specials), Zählung nach `type`.
2. Filter `type == "regular"`; Staffelzählung gegen die bekannte Verteilung
   (22, 22, 16, 22, 22, 22, 23, 23, 23, 23, 23, 23, 23, 20, 20 = 327)
   geprüft – exakte Übereinstimmung.
3. Folgennummern je Staffel lückenlos 1…N, keine doppelten IDs,
   Titel und Airdate bei allen 327 Folgen vorhanden.
4. Wiederholbar über `check_episodes.py` in diesem Ordner:
   `python3 check_episodes.py` (Exit-Code 0 = alles stimmt).
