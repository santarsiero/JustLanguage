#!/usr/bin/env python3
import json
from pathlib import Path
from unidecode import unidecode

# === PATH SETUP ===
HERE         = Path(__file__).resolve().parent               # just-language/balls
PROJECT_ROOT = HERE.parent                                   # just-language
DICT_FILE    = PROJECT_ROOT / "dictionary" / "dictionary_en_final.json"
ALL_BALLS    = HERE / "all_balls.json"
NO_BALL      = HERE / "no_ball.json"

# === LOAD MASTER DICTIONARY ===
if not DICT_FILE.exists():
    raise FileNotFoundError(f"Dictionary not found at {DICT_FILE}")
with DICT_FILE.open("r", encoding="utf-8") as f:
    dictionary = json.load(f)

# === LOAD all_balls.json ===
if not ALL_BALLS.exists():
    raise FileNotFoundError(f"Ball data not found at {ALL_BALLS}")
with ALL_BALLS.open("r", encoding="utf-8") as f:
    all_balls = json.load(f)

# === BUILD DICTIONARY LOOKUP ===
# Map normalized word → list of IDs (usually one)
dict_lookup = {}
for entry in dictionary:
    norm = unidecode(entry["word"]).lower()
    dict_lookup.setdefault(norm, []).append(entry["id"])

# === MATCH & ASSIGN ===
matched_ids = set()
for ball in all_balls:
    for w in ball["words"]:
        norm_w = unidecode(w["word"]).lower()
        if norm_w in dict_lookup:
            # assign the first matching ID
            w["id"] = dict_lookup[norm_w][0]
            matched_ids.add(w["id"])
        # else leave w["id"] as None

# === COLLECT UNMATCHED DICTIONARY WORDS ===
unmatched = [
    {"word": entry["word"], "id": entry["id"]}
    for entry in dictionary
    if entry["id"] not in matched_ids
]

# === SAVE UPDATED all_balls.json ===
with ALL_BALLS.open("w", encoding="utf-8") as f:
    json.dump(all_balls, f, ensure_ascii=False, indent=2)

# === SAVE no_ball.json ===
with NO_BALL.open("w", encoding="utf-8") as f:
    json.dump(unmatched, f, ensure_ascii=False, indent=2)

print(f"✅ Phase 2 complete. {len(unmatched)} words not placed → {NO_BALL.name}")
