#!/usr/bin/env python3
import os
import json
import time
from openai import OpenAI
from pathlib import Path

# === CONFIGURATION ===
MODEL_NAME       = "gpt-4"
# Since the script lives in balls/, the working dir is balls/
BALLS_FOLDER     = Path(".")
INDEX_FILE       = BALLS_FOLDER / "ball_index.json"
OUTPUT_FILE      = BALLS_FOLDER / "all_balls.json"
ERROR_LOG_FILE   = BALLS_FOLDER / "error_log.json"
OPENAI_KEY_ENV   = "OPENAI_API_KEY"
CALL_DELAY_SEC   = 1     # pause between calls to avoid rate limits

# === INITIALIZE CLIENT ===
api_key = os.getenv(OPENAI_KEY_ENV)
if not api_key:
    raise RuntimeError(f"Environment variable {OPENAI_KEY_ENV} not set")
client = OpenAI(api_key=api_key)

# === LOAD BALL INDEX ===
with INDEX_FILE.open("r", encoding="utf-8") as f:
    ball_index = json.load(f)

# === LOAD OR INIT OUTPUTS ===
if OUTPUT_FILE.exists():
    with OUTPUT_FILE.open("r", encoding="utf-8") as f:
        all_balls = json.load(f)
    completed_ids = {b["ballId"] for b in all_balls}
else:
    all_balls = []
    completed_ids = set()

if ERROR_LOG_FILE.exists():
    with ERROR_LOG_FILE.open("r", encoding="utf-8") as f:
        error_log = json.load(f)
else:
    error_log = []

# === BULLETPROOF PROMPT (SYSTEM) ===
base_prompt = """
You are an expert in second-language acquisition and vocabulary development. Your task is to create a list of useful, realistic, and common words related to a given topic that a beginner to intermediate language learner would encounter during everyday conversation.

Please think of every relevant word or phrase that someone might reasonably use in this topic area. The words do not need to be overly basic, but they should be words a learner will likely encounter in real conversations, media, or daily life. You do not need to invent obscure or rare words just to expand the list — but if a word is genuinely useful and relevant to the topic, include it.

There is no limit to how many words you can include. More words are better, as long as each one is genuinely helpful to a language learner trying to communicate well and naturally.

Words can be single terms or short phrases, and you should use the present tense or singular form where appropriate (e.g., "apple" not "apples").

Some topics may include parts (e.g., “Food – Part 1”, “Food – Part 2”). This simply means the topic has been broken into segments based on how common or essential the words are. Part 1 should include the most frequent and necessary terms. Part 2 and beyond expand the category with additional relevant words, but should not repeat earlier entries.

Your entire response must be a single comma-separated list of words or phrases, with no line breaks, numbers, or formatting. Maintain natural spacing within multi-word phrases. Do not add any explanation before or after the list.

If the topic is invalid or there is an issue, return exactly:
"error"

All words must be in English. Do not include foreign language words or translations.

---
Example Input:
Create a list of relevant words for the topic: Kitchen Items

Example Output:
spoon, fork, knife, plate, bowl, cup, glass, pot, pan, stove, oven, microwave, toaster, fridge, cutting board, ladle, spatula, tongs, strainer, blender
"""

# === MAIN LOOP ===
for entry in ball_index:
    bid  = entry["ballId"]
    name = entry["ballName"]

    # Skip if already done
    if bid in completed_ids:
        continue

    user_prompt = f"Create a list of relevant words for the topic: {name}"

    try:
        resp = client.chat.completions.create(
            model=MODEL_NAME,
            messages=[
                {"role": "system", "content": base_prompt.strip()},
                {"role": "user",   "content": user_prompt}
            ]
        )
        output = resp.choices[0].message.content.strip()

        # Handle “error” fallback
        if output.lower() == "error":
            error_log.append({"ballId": bid, "ballName": name})
            print(f"⚠️  Skipped (error): {name}")
        else:
            # Parse CSV list
            words = [w.strip() for w in output.split(",") if w.strip()]
            entries = [{"word": w, "id": None} for w in words]

            all_balls.append({
                "ballId": bid,
                "ballName": name,
                "words": entries
            })
            print(f"✔ Completed  [{bid:03d}] {name}  →  {len(entries)} words")

        # Save progress & errors
        with OUTPUT_FILE.open("w", encoding="utf-8") as f:
            json.dump(all_balls, f, ensure_ascii=False, indent=2)
        with ERROR_LOG_FILE.open("w", encoding="utf-8") as f:
            json.dump(error_log, f, ensure_ascii=False, indent=2)

        # Throttle to avoid rate limits
        time.sleep(CALL_DELAY_SEC)

    except Exception as e:
        print(f"❌ Exception on [{bid:03d}] {name}: {e}")
        error_log.append({"ballId": bid, "ballName": name, "error": str(e)})
        with ERROR_LOG_FILE.open("w", encoding="utf-8") as f:
            json.dump(error_log, f, ensure_ascii=False, indent=2)

# === FINAL SAVE ===
with OUTPUT_FILE.open("w", encoding="utf-8") as f:
    json.dump(all_balls, f, ensure_ascii=False, indent=2)
with ERROR_LOG_FILE.open("w", encoding="utf-8") as f:
    json.dump(error_log, f, ensure_ascii=False, indent=2)

print("\n✅ Phase 1 complete — all balls generated or logged errors.")
