#!/usr/bin/env python3
import json
from math import ceil
from pathlib import Path

# === CONFIG ===
BASE_DIR            = Path(".")  # run from just-language/balls/
ALL_BALLS_IN        = BASE_DIR / "all_balls.json"
ALL_BALLS_OUT       = BASE_DIR / "all_balls_split.json"
BALL_INDEX_OUT      = BASE_DIR / "ball_index_split.json"
ID_MAP_OUT          = BASE_DIR / "old_to_new_ball_ids.json"

# Split parameters
CANDIDATE_SIZES     = [25, 30, 35, 40]
MIN_LAST_CHUNK      = 20       # ensure final chunk isn't tiny
NO_SPLIT_MAX        = 40       # if <= 40, keep as single part

def choose_part_size(n: int) -> int:
    """Choose S in {25,30,35,40} per user's fitness rule."""
    # perfect split wins (smallest S with 0 remainder)
    for S in sorted(CANDIDATE_SIZES):
        if n % S == 0:
            return S
    # else lowest fitness ratio, tie -> smaller S
    # FR = (S - (n % S)) / S
    best = None
    for S in sorted(CANDIDATE_SIZES):
        r = n % S
        fr = (S - r) / S
        cand = (fr, S)
        if best is None or cand < best:
            best = cand
    return best[1]

def chunk_by_size(words, S):
    """Chunk list into consecutive slices of size ~S, then rebalance so last >= MIN_LAST_CHUNK."""
    if len(words) <= NO_SPLIT_MAX:
        return [words[:]]  # no split

    # initial chunking
    chunks = [words[i:i+S] for i in range(0, len(words), S)]

    # if the last chunk is too small, borrow from prior chunks
    if len(chunks) > 1 and len(chunks[-1]) < MIN_LAST_CHUNK:
        deficit = MIN_LAST_CHUNK - len(chunks[-1])
        i = -2
        while deficit > 0 and abs(i) <= len(chunks):
            donor = chunks[i]
            # only donate if donor stays >= 25 (target min size)
            while deficit > 0 and len(donor) > 25:
                chunks[-1].insert(0, donor.pop())  # move one item from donor end to last start
                deficit -= 1
            i -= 1
        # If still deficit > 0 (extreme corner), we did what we could.

    return chunks

def split_ball(ball):
    """Return list of parts: each part is dict with ballName (with Part X) and words subset."""
    words = ball.get("words", [])
    n = len(words)

    if n <= NO_SPLIT_MAX:
        return [{
            "originalBallId": ball["ballId"],
            "ballName": ball["ballName"],  # no "Part 1" suffix for singletons
            "words": words
        }]

    S = choose_part_size(n)
    chunks = chunk_by_size(words, S)

    parts = []
    for idx, chunk in enumerate(chunks, start=1):
        name = f'{ball["ballName"]} – Part {idx}'
        parts.append({
            "originalBallId": ball["ballId"],
            "ballName": name,
            "words": chunk
        })
    return parts

def main():
    # Load source
    with ALL_BALLS_IN.open("r", encoding="utf-8") as f:
        all_balls = json.load(f)

    # Preserve input order (by ballId ascending, then as-is)
    all_balls.sort(key=lambda b: b.get("ballId", 10**9))

    # Split
    all_parts = []
    for ball in all_balls:
        parts = split_ball(ball)
        all_parts.extend(parts)

    # Renumber so parts of the same original ball get consecutive new IDs
    # Strategy:
    # - Walk through original balls in order; for each group's parts, assign consecutive IDs
    # - Build old->new mapping for originalBallId -> [newIds...]
    new_balls = []
    ball_index = []
    old_to_new = {}

    next_id = 1
    i = 0
    while i < len(all_parts):
        obid = all_parts[i]["originalBallId"]
        # collect this group's parts
        group = []
        j = i
        while j < len(all_parts) and all_parts[j]["originalBallId"] == obid:
            group.append(all_parts[j])
            j += 1

        # assign consecutive IDs for this group
        new_ids_for_group = []
        for part in group:
            new_balls.append({
                "ballId": next_id,
                "ballName": part["ballName"],
                "words": part["words"]
            })
            ball_index.append({
                "ballId": next_id,
                "ballName": part["ballName"],
                "wordCount": len(part["words"])
            })
            new_ids_for_group.append(next_id)
            next_id += 1

        old_to_new[str(obid)] = new_ids_for_group
        i = j

    # Save outputs
    with ALL_BALLS_OUT.open("w", encoding="utf-8") as f:
        json.dump(new_balls, f, ensure_ascii=False, indent=2)

    with BALL_INDEX_OUT.open("w", encoding="utf-8") as f:
        json.dump(ball_index, f, ensure_ascii=False, indent=2)

    with ID_MAP_OUT.open("w", encoding="utf-8") as f:
        json.dump(old_to_new, f, ensure_ascii=False, indent=2)

    # Quick summary
    total_words = sum(b["wordCount"] for b in ball_index)
    max_wc = max(b["wordCount"] for b in ball_index) if ball_index else 0
    min_wc = min(b["wordCount"] for b in ball_index) if ball_index else 0
    print(f"✅ Done. Wrote {len(new_balls)} balls.")
    print(f"   Total words: {total_words} | min per ball: {min_wc} | max per ball: {max_wc}")
    print(f"   Files: {ALL_BALLS_OUT.name}, {BALL_INDEX_OUT.name}, {ID_MAP_OUT.name}")

if __name__ == "__main__":
    main()
