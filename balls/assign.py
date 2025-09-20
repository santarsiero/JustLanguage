#!/usr/bin/env python3
import os
import json
import time
from openai import OpenAI
from pathlib import Path

# === CONFIGURATION ===
MODEL_NAME       = "gpt-4"
BASE_DIR         = Path('.')  # script lives in just-language/balls/
BALL_INDEX_FILE  = BASE_DIR / 'ball_index.json'
NO_BALL_FILE     = BASE_DIR / 'no_ball.json'
BALLED_UP_FILE   = BASE_DIR / 'balled_up.json'
NEEDS_BALL_FILE  = BASE_DIR / 'needs_balls.json'
OPENAI_KEY_ENV   = 'OPENAI_API_KEY'
CALL_DELAY_SEC   = 1  # seconds between API calls

# === INITIALIZE CLIENT ===
api_key = os.getenv(OPENAI_KEY_ENV)
if not api_key:
    raise RuntimeError(f"Environment variable {OPENAI_KEY_ENV} not set")
client = OpenAI(api_key=api_key)

# === LOAD CATEGORY LIST ===
with BALL_INDEX_FILE.open('r', encoding='utf-8') as f:
    categories = json.load(f)
categories_json = json.dumps(categories, ensure_ascii=False)

# === BUILD SYSTEM PROMPT ===
system_prompt = f"""
You are an expert in second‐language acquisition and vocabulary taxonomy. Below is the JSON array of all categories, each with a numeric ballId and exact ballName:

{categories_json}

Now, assign the following input word to exactly one of these categories. The input word represents its most common usage; it does not have to fit perfectly, but should be meaningfully related. If it does not relate to any category, reply with null.

Output format (strict):
<ballName>,<ballId>

Only output those two items separated by a single comma. Do not include any extra punctuation, quotes, or commentary. If no category fits, output exactly:

null

Examples:
User: skyscraper
Assistant: Buildings & Infrastructure,32

User: banana
Assistant: Food – Fruits & Vegetables,6

User: medieval
Assistant: null
""".strip()

# === LOAD OR INIT OUTPUT FILES ===
if BALLED_UP_FILE.exists():
    with BALLED_UP_FILE.open('r', encoding='utf-8') as f:
        balled_up = json.load(f)
else:
    balled_up = []

if NEEDS_BALL_FILE.exists():
    with NEEDS_BALL_FILE.open('r', encoding='utf-8') as f:
        needs_balls = json.load(f)
else:
    needs_balls = []

# Track processed IDs to avoid repeats
processed_ids = {entry['id'] for entry in balled_up + needs_balls}

# === PROCESS no_ball.json ===
with NO_BALL_FILE.open('r', encoding='utf-8') as f:
    no_ball = json.load(f)

for item in no_ball:
    word = item['word']
    wid  = item['id']
    if wid in processed_ids:
        continue  # already processed

    user_prompt = f"User: Place the word \"{word}\" into the best category."
    try:
        response = client.chat.completions.create(
            model=MODEL_NAME,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user",   "content": user_prompt}
            ]
        )
        output = response.choices[0].message.content.strip()

        if output.lower() == 'null':
            needs_balls.append({"word": word, "id": wid})
            print(f"⚠️  Needs new ball: {word} ({wid})")
        else:
            parts = [p.strip() for p in output.split(',', 1)]
            if len(parts) == 2:
                cat_name, cat_id_str = parts
                try:
                    cat_id = int(cat_id_str)
                    balled_up.append({
                        "word":     word,
                        "id":       wid,
                        "ballName": cat_name,
                        "ballId":   cat_id
                    })
                    print(f"✔ Assigned: {word} ({wid}) -> {cat_name},{cat_id}")
                except ValueError:
                    # Malformed ID
                    needs_balls.append({"word": word, "id": wid})
                    print(f"❌ Malformed response for {word}: {output}")
            else:
                needs_balls.append({"word": word, "id": wid})
                print(f"❌ Unexpected format for {word}: {output}")

        # Save progress after each word
        with BALLED_UP_FILE.open('w', encoding='utf-8') as f:
            json.dump(balled_up, f, ensure_ascii=False, indent=2)
        with NEEDS_BALL_FILE.open('w', encoding='utf-8') as f:
            json.dump(needs_balls, f, ensure_ascii=False, indent=2)

        processed_ids.add(wid)
        time.sleep(CALL_DELAY_SEC)

    except Exception as e:
        print(f"❌ Exception processing {word} ({wid}): {e}")
        needs_balls.append({"word": word, "id": wid})
        # Save immediately on error
        with NEEDS_BALL_FILE.open('w', encoding='utf-8') as f:
            json.dump(needs_balls, f, ensure_ascii=False, indent=2)

print("\n✅ Phase 4.1 complete — category assignment done.")  
