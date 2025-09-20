#!/usr/bin/env python3
import json
from pathlib import Path

# === CONFIG ===
BASE_DIR          = Path('.')  # run from just-language/balls/
ALL_BALLS_FILE    = BASE_DIR / 'all_balls.json'
ENTRY_COUNT_FILE  = BASE_DIR / 'ball_entry_count.json'

# === LOAD all_balls.json ===
with ALL_BALLS_FILE.open('r', encoding='utf-8') as f:
    all_balls = json.load(f)

# === COUNT WORDS ===
counts = []
for ball in all_balls:
    count = len(ball.get("words", []))
    counts.append({
        "ballId": ball["ballId"],
        "ballName": ball["ballName"],
        "wordCount": count
    })

# === SAVE OUTPUT ===
with ENTRY_COUNT_FILE.open('w', encoding='utf-8') as f:
    json.dump(counts, f, ensure_ascii=False, indent=2)

print(f"✅ Counted words in {len(all_balls)} balls. Results written to {ENTRY_COUNT_FILE.name}")
