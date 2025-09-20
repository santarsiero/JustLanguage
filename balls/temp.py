#!/usr/bin/env python3
import json
from pathlib import Path

# === CONFIGURATION ===
BASE_DIR         = Path('.')  # script lives in just-language/balls/
EXTRA_FILE       = BASE_DIR / 'extra_words.json'
NEEDS_DEF2_FILE  = BASE_DIR / 'needs_def2.json'

# === LOAD extra_words.json ===
with EXTRA_FILE.open('r', encoding='utf-8') as f:
    extra_balls = json.load(f)

# === ASSIGN NEW IDS FOR NULL ENTRIES ===
next_id = 8751
needs_def2 = []

for ball in extra_balls:
    for entry in ball.get('words', []):
        if entry.get('id') is None:
            entry['id'] = next_id
            needs_def2.append({'word': entry['word'], 'id': next_id})
            next_id += 1

# === SAVE UPDATED extra_words.json ===
with EXTRA_FILE.open('w', encoding='utf-8') as f:
    json.dump(extra_balls, f, ensure_ascii=False, indent=2)

# === SAVE needs_def2.json ===
with NEEDS_DEF2_FILE.open('w', encoding='utf-8') as f:
    json.dump(needs_def2, f, ensure_ascii=False, indent=2)

print(f"✅ Assigned {len(needs_def2)} new IDs (starting at 8751) and wrote {NEEDS_DEF2_FILE.name}.")
