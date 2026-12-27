# Texturen – Lizenzen & Herkunft

Alle Texturen stammen von [Poly Haven](https://polyhaven.com) und stehen unter **CC0**
(Public Domain, keine Namensnennung erforderlich). Heruntergeladen am 2026-12-27 über die
Poly Haven API (`https://api.polyhaven.com/assets?t=textures`, `https://api.polyhaven.com/files/<id>`),
je Set Diffuse + Normal (OpenGL, `nor_gl`) + Roughness als 1k JPG.
Keine Poliigon-Assets, keine Serienbilder.

**Gesamt ursprünglich 20,28 MB; für Handy-Ladezeit JPG-Qualität optimiert (Auflösung bleibt 1024×1024), danach 6,89 MB.**

Zusätzlich liegen dieselben Bilder als Base64-Text unter `assets/textures-b64/*.txt`,
weil der GitHub-Upload über den MCP-Connector nur UTF-8-Text überträgt (keine Binärdateien).
Der Spiel-Loader erkennt automatisch, welche Form vorliegt.

| Set | Poly Haven ID | Name | URL | Lizenz | Dateien (Maße, Größe) | Set-Größe |
|---|---|---|---|---|---|---|
| asphalt | `asphalt_02` | Asphalt 02 | https://polyhaven.com/a/asphalt_02 | CC0 | `asphalt_diff.jpg` (1024×1024, 715 KB)<br>`asphalt_nor.jpg` (1024×1024, 1211 KB)<br>`asphalt_rough.jpg` (1024×1024, 531 KB) | 2.52 MB |
| brick | `red_brick` | Red Brick | https://polyhaven.com/a/red_brick | CC0 | `brick_diff.jpg` (1024×1024, 748 KB)<br>`brick_nor.jpg` (1024×1024, 1027 KB)<br>`brick_rough.jpg` (1024×1024, 174 KB) | 2.00 MB |
| concrete | `concrete_floor_02` | Concrete Floor 02 | https://polyhaven.com/a/concrete_floor_02 | CC0 | `concrete_diff.jpg` (1024×1024, 758 KB)<br>`concrete_nor.jpg` (1024×1024, 188 KB)<br>`concrete_rough.jpg` (1024×1024, 311 KB) | 1.29 MB |
| planks | `weathered_brown_planks` | Weathered Brown Planks | https://polyhaven.com/a/weathered_brown_planks | CC0 | `planks_diff.jpg` (1024×1024, 221 KB)<br>`planks_nor.jpg` (1024×1024, 218 KB)<br>`planks_rough.jpg` (1024×1024, 229 KB) | 0.68 MB |
| grass | `leafy_grass` | Leafy Grass | https://polyhaven.com/a/leafy_grass | CC0 | `grass_diff.jpg` (1024×1024, 1167 KB)<br>`grass_nor.jpg` (1024×1024, 1432 KB)<br>`grass_rough.jpg` (1024×1024, 499 KB) | 3.17 MB |
| dirt | `brown_mud_leaves_01` | Brown Mud Leaves 01 | https://polyhaven.com/a/brown_mud_leaves_01 | CC0 | `dirt_diff.jpg` (1024×1024, 1179 KB)<br>`dirt_nor.jpg` (1024×1024, 1451 KB)<br>`dirt_rough.jpg` (1024×1024, 629 KB) | 3.34 MB |
| stone | `rustic_stone_wall_02` | Rustic Stone Wall 02 | https://polyhaven.com/a/rustic_stone_wall_02 | CC0 | `stone_diff.jpg` (1024×1024, 776 KB)<br>`stone_nor.jpg` (1024×1024, 1163 KB)<br>`stone_rough.jpg` (1024×1024, 505 KB) | 2.50 MB |
| plaster | `damaged_plaster` | Damaged Plaster | https://polyhaven.com/a/damaged_plaster | CC0 | `plaster_diff.jpg` (1024×1024, 831 KB)<br>`plaster_nor.jpg` (1024×1024, 937 KB)<br>`plaster_rough.jpg` (1024×1024, 411 KB) | 2.23 MB |
| roof | `grey_roof_01` | Grey Roof 01 | https://polyhaven.com/a/grey_roof_01 | CC0 | `roof_diff.jpg` (1024×1024, 410 KB)<br>`roof_nor.jpg` (1024×1024, 608 KB)<br>`roof_rough.jpg` (1024×1024, 395 KB) | 1.45 MB |
| metal | `rusty_metal_02` | Rusty Metal 02 | https://polyhaven.com/a/rusty_metal_02 | CC0 | `metal_diff.jpg` (1024×1024, 552 KB)<br>`metal_nor.jpg` (1024×1024, 394 KB)<br>`metal_rough.jpg` (1024×1024, 132 KB) | 1.10 MB |

## Verwendung im Spiel (Three.js)

- `*_diff.jpg` → `map` (sRGB / `SRGBColorSpace`)
- `*_nor.jpg` → `normalMap` (OpenGL-Konvention, passt zu Three.js; linear, kein sRGB)
- `*_rough.jpg` → `roughnessMap` (linear, kein sRGB)
- Alle Maps sind kachelbar (Poly Haven PBR-Texturen sind nahtlos).

## Einsatzvorschläge

- `asphalt` – Straße / Motel-Parkplatz
- `brick` – Motel-/Hauswand außen
- `concrete` – Motel-Gang, Gehweg, Kellerboden
- `planks` – altes Holzhaus, Scheune, Veranda
- `grass` – Gras-/Friedhofs-/Waldboden (Leafy Grass)
- `dirt` – schlammiger Weg, Grab-Erde (Mud + Leaves)
- `stone` – Friedhofsmauer, Grabsteine, Steinwand
- `plaster` – beschädigte Innen-/Außenwand (altes Haus/Motel)
- `roof` – graue Dachziegel/-schindeln
- `metal` – rostiges Metall (Türen, Tonnen, Schilder, Impala-nahes Blech – ohne Markenbezug)
