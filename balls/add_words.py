#!/usr/bin/env python3
import json
from pathlib import Path

# === CONFIGURATION ===
BASE_DIR         = Path('.')  # script lives in just-language/balls/
ALL_BALLS_FILE   = BASE_DIR / 'all_balls.json'
BALLED_UP_FILE   = BASE_DIR / 'balled_up.json'

# === LOAD DATA ===
with ALL_BALLS_FILE.open('r', encoding='utf-8') as f:
    all_balls = json.load(f)

with BALLED_UP_FILE.open('r', encoding='utf-8') as f:
    balled_up = json.load(f)

# === BUILD A LOOKUP FOR BALLS BY ID ===
ball_map = {ball['ballId']: ball for ball in all_balls}

# === SPLICE IN NEW WORDS ===
for entry in balled_up:
    word    = entry['word']
    wid     = entry['id']
    bid     = entry['ballId']
    # Find the target ball
    ball = ball_map.get(bid)
    if not ball:
        print(f"⚠️  Unknown ballId {bid} for word {word}")
        continue

    # Check for duplicates by ID
    if any(w.get('id') == wid for w in ball['words']):
        continue

    # Append the new word
    ball['words'].append({"word": word, "id": wid})
    print(f"✔ Added {word} ({wid}) to ballId {bid} ({ball['ballName']})")

# === SAVE UPDATED all_balls.json ===
with ALL_BALLS_FILE.open('w', encoding='utf-8') as f:
    json.dump(all_balls, f, ensure_ascii=False, indent=2)

print("\n✅ Phase 4.2 complete — all_balls.json updated with new entries.")
