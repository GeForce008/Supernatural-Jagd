#!/usr/bin/env python3
"""Prüft episodes.json: Gesamtzahl, Staffelverteilung, Nummerierung, Pflichtfelder."""
import json
import pathlib
import sys
from collections import Counter

EXPECTED = [22, 22, 16, 22, 22, 22, 23, 23, 23, 23, 23, 23, 23, 20, 20]  # = 327
path = pathlib.Path(__file__).with_name("episodes.json")
episodes = json.loads(path.read_text(encoding="utf-8"))

errors = []
if len(episodes) != 327:
    errors.append(f"Gesamtzahl {len(episodes)} != 327")

counts = Counter(e["season"] for e in episodes)
actual = [counts.get(s, 0) for s in range(1, 16)]
if actual != EXPECTED:
    errors.append(f"Staffelverteilung {actual} != {EXPECTED}")

ids = [e["id"] for e in episodes]
if len(set(ids)) != len(ids):
    errors.append("Doppelte IDs")

for s in range(1, 16):
    nums = sorted(e["episode"] for e in episodes if e["season"] == s)
    if nums != list(range(1, len(nums) + 1)):
        errors.append(f"Staffel {s}: Nummerierung nicht lückenlos: {nums}")

for e in episodes:
    if set(e) != {"id", "season", "episode", "title", "airdate", "year"}:
        errors.append(f"{e.get('id')}: unerwartete Felder {sorted(e)}")
    if e["id"] != f"S{e['season']:02d}E{e['episode']:02d}":
        errors.append(f"{e['id']}: ID passt nicht zu Staffel/Folge")
    if not e["title"] or not e["airdate"] or e["year"] != int(e["airdate"][:4]):
        errors.append(f"{e['id']}: Titel/Airdate/Year unvollständig oder inkonsistent")

print(f"Datei: {path}")
print(f"Gesamt: {len(episodes)} Folgen, {len(counts)} Staffeln")
for s in range(1, 16):
    print(f"  Staffel {s:02d}: {counts.get(s, 0)}")
print(f"Erste Folge: {episodes[0]['id']} {episodes[0]['title']} ({episodes[0]['airdate']})")
print(f"Letzte Folge: {episodes[-1]['id']} {episodes[-1]['title']} ({episodes[-1]['airdate']})")
if errors:
    print("FEHLER:")
    for err in errors:
        print(f"  - {err}")
    sys.exit(1)
print("OK: 327 reguläre Folgen, Verteilung und Nummerierung stimmen.")
