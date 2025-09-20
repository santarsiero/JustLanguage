#!/usr/bin/env python3
import json
from pathlib import Path
from collections import defaultdict

# Run from just-language/balls/
BALL_INDEX_FILE = Path("ball_index_split.json")
LEVELS_PLAN_FILE = Path("levels_plan.json")

def load_json(path: Path):
    with path.open("r", encoding="utf-8") as f:
        return json.load(f)

def main():
    if not BALL_INDEX_FILE.exists():
        print(f"❌ Missing {BALL_INDEX_FILE}")
        return
    if not LEVELS_PLAN_FILE.exists():
        print(f"❌ Missing {LEVELS_PLAN_FILE}")
        return

    index = load_json(BALL_INDEX_FILE)          # list of {ballId, ballName, wordCount}
    levels = load_json(LEVELS_PLAN_FILE)        # list of {levelId, levelName, note, totalWordCount, balls:[{ballId, ballName, wordCount}]}

    # Build lookup from levels_plan: ballId -> [(levelId, levelName, ballName_in_level)]
    lvl_lookup = defaultdict(list)
    for lvl in levels:
        level_id = lvl.get("levelId")
        level_name = lvl.get("levelName")
        for b in lvl.get("balls", []):
            lvl_lookup[b["ballId"]].append((level_id, level_name, b["ballName"]))

    errors = 0

    # 1) Check every ball in index is present exactly once in levels, and ballName matches
    for idx_ball in index:
        bid = idx_ball["ballId"]
        bname_index = idx_ball["ballName"]

        placements = lvl_lookup.get(bid, [])
        if not placements:
            print(f"❌ MISSING in levels_plan: ballId={bid}  name='{bname_index}'")
            errors += 1
            continue

        if len(placements) > 1:
            where = ", ".join([f"level {lid} ('{lname}')" for lid, lname, _ in placements])
            print(f"❌ DUPLICATE in levels_plan: ballId={bid} appears in {len(placements)} levels -> {where}")
            errors += 1

        # Compare names (take the first placement)
        lvl_ball_name = placements[0][2]
        if bname_index != lvl_ball_name:
            lid, lname, _ = placements[0]
            print(f"❌ NAME MISMATCH for ballId={bid}:")
            print(f"   index : '{bname_index}'")
            print(f"   levels: '{lvl_ball_name}'   (in level {lid} '{lname}')")
            errors += 1

    # 2) Check for extra balls present in levels that aren’t in index
    index_ids = {b["ballId"] for b in index}
    levels_ids = set(lvl_lookup.keys())
    extras = levels_ids - index_ids
    if extras:
        print("\n❌ EXTRA ballIds present in levels_plan (not in ball_index_split):")
        for bid in sorted(extras):
            placements = lvl_lookup[bid]
            where = ", ".join([f"level {lid} ('{lname}') as '{bname}'" for lid, lname, bname in placements])
            print(f"   ballId={bid} -> {where}")
        errors += len(extras)

    # 3) Summary
    total_index = len(index)
    total_levels_refs = sum(len(v) for v in lvl_lookup.values())
    print("\n— Summary —")
    print(f"Index balls            : {total_index}")
    print(f"Levels balls (refs)    : {total_levels_refs}")
    print(f"Unique ballIds in levels: {len(levels_ids)}")
    if errors == 0:
        print("✅ All good: every ball is present exactly once with matching names.")
    else:
        print(f"⚠️ Completed with {errors} issue(s).")

if __name__ == "__main__":
    main()
