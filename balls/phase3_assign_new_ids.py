#!/usr/bin/env python3
import json
from pathlib import Path

# === CONFIGURATION ===
# Script working directory should be just-language/balls/
ALL_BALLS_FILE = Path("all_balls.json")
NEEDS_DEF_FILE = Path("needs_definitions.json")

# === LOAD all_balls.json ===
with ALL_BALLS_FILE.open("r", encoding="utf-8") as f:
    all_balls = json.load(f)

# === ASSIGN NEW IDS ===
next_id = 3119
needs_definitions = []

for ball in all_balls:
    for entry in ball["words"]:
        if entry.get("id") is None:
            entry["id"] = next_id
            needs_definitions.append({"word": entry["word"], "id": next_id})
            next_id += 1

# === SAVE UPDATED all_balls.json ===
with ALL_BALLS_FILE.open("w", encoding="utf-8") as f:
    json.dump(all_balls, f, ensure_ascii=False, indent=2)

# === SAVE needs_definitions.json ===
with NEEDS_DEF_FILE.open("w", encoding="utf-8") as f:
    json.dump(needs_definitions, f, ensure_ascii=False, indent=2)

print(f"✅ Phase 3 complete: Assigned {len(needs_definitions)} new IDs starting at 3119.")
