#!/usr/bin/env python3
import json
from pathlib import Path

idx_file = Path("ball_index.json")
with idx_file.open("r", encoding="utf-8") as f:
    index = json.load(f)

new_balls = [
  { "ballId": 131, "ballName": "Genetics & Evolution" },
  { "ballId": 132, "ballName": "Abstract Concepts & Traits" },
  { "ballId": 133, "ballName": "Politics & Social Issues" },
  { "ballId": 134, "ballName": "Crime & Violence" },
  { "ballId": 135, "ballName": "Publishing & Media" }
]

# Append and save
index.extend(new_balls)
with idx_file.open("w", encoding="utf-8") as f:
    json.dump(index, f, ensure_ascii=False, indent=2)

print("✅ ball_index.json updated with 5 new categories (131–135).")
