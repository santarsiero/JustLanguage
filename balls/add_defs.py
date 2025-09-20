import os
import json
import openai
import time
import re

# --- CONFIG ---
API_KEY = os.environ.get("OPENAI_API_KEY")
if not API_KEY:
    raise Exception("API key not found. Please set the OPENAI_API_KEY environment variable.")

client = openai.OpenAI(api_key=API_KEY)

NEEDS_DEFINITIONS_FILE = "needs_def2.json"
ALL_BALLS_FILE = "extra_words.json"
OUTPUT_FILE = "extra_defs_en2.json"
ERROR_FILE = "extra_defs_errors.json"
BATCH_SIZE = 50
MODEL = "gpt-4o"

def extract_json(text):
    """
    Extracts the first JSON object from a string.
    Handles triple backticks, optional 'json' label, and extra whitespace.
    """
    text = text.strip()
    # Remove triple backticks (with or without 'json')
    if text.startswith("```"):
        text = re.sub(r"^```[a-zA-Z]*\n?", "", text)
        text = re.sub(r"\n?```$", "", text)
        text = text.strip()
    # Extract first JSON object
    match = re.search(r"\{.*\}", text, re.DOTALL)
    if match:
        return match.group(0)
    else:
        raise ValueError("No JSON object found in the response!")

def fill_optional_fields(entry):
    # Ensure synonyms and antonyms are always arrays of 3 (null-filled)
    for k in ["synonyms", "antonyms"]:
        if k not in entry or not isinstance(entry[k], list) or len(entry[k]) != 3:
            entry[k] = [None, None, None]
    # Ensure forms is present and has all keys
    if "forms" not in entry or not isinstance(entry["forms"], dict):
        entry["forms"] = {
            "present": None,
            "past": None,
            "future": None,
            "present_participle": None,
            "plural": None
        }
    else:
        for fk in ["present", "past", "future", "present_participle", "plural"]:
            if fk not in entry["forms"]:
                entry["forms"][fk] = None
    return entry

# --- LOAD INPUTS ---
with open(NEEDS_DEFINITIONS_FILE, "r") as f:
    needs_definitions = json.load(f)

with open(ALL_BALLS_FILE, "r") as f:
    all_balls = json.load(f)

# --- Helper: Map word ID to first found category ---
id_to_category = {}
for ball in all_balls:
    ball_name = ball.get("ballName")
    for word in ball.get("words", []):
        if word["id"] not in id_to_category:
            id_to_category[word["id"]] = ball_name

# --- Resume from checkpoint/output if exists ---
output = []
errors = []
processed_ids = set()

if os.path.exists(OUTPUT_FILE):
    with open(OUTPUT_FILE, "r") as f:
        output = json.load(f)
    processed_ids = {entry["id"] for entry in output}
    print(f"Resuming: {len(output)} words already processed.")

if os.path.exists(ERROR_FILE):
    with open(ERROR_FILE, "r") as f:
        errors = json.load(f)

# --- Bulletproof system message ---
SYSTEM_PROMPT = (
    "You are an expert dictionary writer for a language-learning app. "
    "Your top priority is to provide accurate, clear, and helpful definitions and example sentences. "
    "If a word is basic or if category context is not helpful, just use a standard dictionary definition. "
    "Synonyms, antonyms, and forms are only needed if they are common and unambiguous—otherwise, use nulls. "
    "You must always return a JSON object with the required fields and the same structure every time."
)

# --- Bulletproof user prompt template ---
USER_PROMPT_TEMPLATE = """
For the English word "{word}" (id: {id}), which is found in the category: "{category}", create a complete English dictionary entry as a valid JSON object, and nothing else.

Most important: provide clear, correct definitions and two good example sentences for the word, suitable for language learners.

Synonyms, antonyms, and forms are helpful but not required—use null if you are unsure or if they do not naturally apply.

Include:
- "id": integer
- "word": string
- "part_of_speech": string
- "definition": standard English dictionary definition (one sentence)
- "definition_learner": simple, learner-friendly definition (may be the same as definition for easy words)
- "examples": array of 2 sentences using the word in clear, everyday ways (use null if not possible)
- "synonyms": array of 3 strings or null (always 3 elements, use null for any missing)
- "antonyms": array of 3 strings or null (always 3 elements, use null for any missing)
- "forms": object with keys (string or null if not applicable): present, past, future, present_participle, plural

If a field is not applicable or you are unsure, use the JSON value null (not the string "null"). Never add extra fields or commentary. Only return the raw JSON object.
"""

# --- MAIN LOOP ---
for idx, word_info in enumerate(needs_definitions):
    word_id = word_info["id"]
    word = word_info["word"]

    if word_id in processed_ids:
        continue  # already done

    category = id_to_category.get(word_id, None)
    if not category:
        print(f"Warning: No category found for word '{word}' (id: {word_id})")
        errors.append(word_info)
        continue

    prompt = USER_PROMPT_TEMPLATE.format(word=word, id=word_id, category=category)
    success = False
    retries = 0

    while not success and retries < 3:
        try:
            response = client.chat.completions.create(
                model=MODEL,
                messages=[
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.2,
                max_tokens=700
            )
            answer = response.choices[0].message.content.strip()
            print("RAW RESPONSE:", answer)
            clean_answer = extract_json(answer)
            entry = json.loads(clean_answer)
            # Check for *required* fields only (definitions and examples)
            required_fields = ["id", "word", "part_of_speech", "definition", "definition_learner", "examples"]
            if not all(k in entry for k in required_fields):
                raise ValueError(f"Missing required fields: {', '.join([k for k in required_fields if k not in entry])}")
            entry = fill_optional_fields(entry)
            output.append(entry)
            processed_ids.add(word_id)
            success = True
        except Exception as e:
            print(f"Error for word '{word}' (id {word_id}): {e}")
            retries += 1
            time.sleep(2)

    if not success:
        # Fallback: re-prompt with NO category context, just the word and "simple dictionary entry"
        fallback_prompt = (
            f'For the English word "{word}" (id: {word_id}), create a simple English dictionary entry as a valid JSON object, and nothing else. '
            'Definitions and examples are most important. Use null for any missing fields or if you are unsure. '
            'Include: id, word, part_of_speech, definition, definition_learner, examples, synonyms, antonyms, forms (see original instructions).'
        )
        try:
            response = client.chat.completions.create(
                model=MODEL,
                messages=[
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": fallback_prompt}
                ],
                temperature=0.2,
                max_tokens=700
            )
            answer = response.choices[0].message.content.strip()
            print(f"Fallback for word '{word}' (id {word_id})")
            clean_answer = extract_json(answer)
            entry = json.loads(clean_answer)
            required_fields = ["id", "word", "part_of_speech", "definition", "definition_learner", "examples"]
            if not all(k in entry for k in required_fields):
                raise ValueError(f"Missing required fields: {', '.join([k for k in required_fields if k not in entry])}")
            entry = fill_optional_fields(entry)
            output.append(entry)
            processed_ids.add(word_id)
            print(f"Fallback worked for word '{word}' (id {word_id})")
        except Exception as e:
            print(f"Failed for word '{word}' (id {word_id}), even after fallback. Logging to errors.")
            errors.append(word_info)

    # Checkpoint/save
    if (len(output) % BATCH_SIZE == 0) or (idx == len(needs_definitions) - 1):
        print(f"Checkpoint at {len(output)} words.")
        with open(OUTPUT_FILE, "w") as f:
            json.dump(output, f, indent=2)
        with open(ERROR_FILE, "w") as f:
            json.dump(errors, f, indent=2)

print("Done! All completed entries in extra_defs_en.json.")
print("Any errors in extra_defs_errors.json.")
