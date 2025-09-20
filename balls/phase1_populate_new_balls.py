#!/usr/bin/env python3
import os
import json
import time
from openai import OpenAI
from pathlib import Path

# === CONFIGURATION ===
MODEL_NAME      = "gpt-4"
OPENAI_KEY_ENV  = "OPENAI_API_KEY"
DELAY_SEC       = 1  # seconds between API calls
BALLS_DIR       = Path('.')  # run from just‐language/balls/
INDEX_FILE      = BALLS_DIR / "ball_index.json"
EXTRA_OUTPUT    = BALLS_DIR / "extra_words.json"

# IDs of the five new balls
NEW_IDS = {131, 132, 133, 134, 135}

# === BULLETPROOF PROMPT (Phase 1 style) ===
BASE_PROMPT = """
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
""".strip()

# === INITIALIZE CLIENT ===
api_key = os.getenv(OPENAI_KEY_ENV)
if not api_key:
    raise RuntimeError(f"Environment variable {OPENAI_KEY_ENV} not set")
client = OpenAI(api_key=api_key)

# === LOAD INDEX ===
with INDEX_FILE.open('r', encoding='utf-8') as f:
    index = json.load(f)

# === FILTER NEW BALLS ===
new_balls = [b for b in index if b["ballId"] in NEW_IDS]

# === GENERATE WORD LISTS ===
extra_results = []
for ball in new_balls:
    bid  = ball["ballId"]
    name = ball["ballName"]
    print(f"▶ Generating for [{bid}] {name}...")
    prompt = f"Create a list of relevant words for the topic: {name}"
    try:
        resp = client.chat.completions.create(
            model=MODEL_NAME,
            messages=[
                {"role":"system", "content": BASE_PROMPT},
                {"role":"user",   "content": prompt}
            ]
        )
        output = resp.choices[0].message.content.strip()
        if output.lower() == "error":
            print(f"⚠️  GPT returned error for {name}, skipping.")
            continue

        words = [w.strip() for w in output.split(",") if w.strip()]
        entries = [{"word": w, "id": None} for w in words]
        extra_results.append({
            "ballId": bid,
            "ballName": name,
            "words": entries
        })
        print(f"✔ Received {len(entries)} words for [{bid}] {name}")

    except Exception as e:
        print(f"❌ Exception for [{bid}] {name}: {e}")

    time.sleep(DELAY_SEC)

# === SAVE EXTRA WORDS ===
with EXTRA_OUTPUT.open('w', encoding='utf-8') as f:
    json.dump(extra_results, f, ensure_ascii=False, indent=2)

print(f"\n✅ Written {len(extra_results)} new ball entries to {EXTRA_OUTPUT.name}")
