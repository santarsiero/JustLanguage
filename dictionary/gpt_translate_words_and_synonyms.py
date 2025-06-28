import openai
import json
import os
import time

# ============ CONFIGURATION ============
INPUT_FILE = "master_dictionary_with_ids.json"
OUTPUT_FILE = "gpt_words_sv.json"
ERROR_FILE = "gpt_translation_errors_sv.json"
CHECKPOINT_FILE = "gpt_checkpoint_sv.json"
MODEL = "gpt-4o"
TARGET_LANGUAGE = "Swedish"   # e.g., "French", "Italian" for other langs
CHECKPOINT_INTERVAL = 25      # Save every N words
SLEEP = 1                     # seconds between API calls

client = openai.OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

def build_prompt(word, target_language):
    return (
        f"Translate the following English word into {target_language}, using its most common, everyday meaning as would be understood by a language learner. "
        f'If you are unable to translate the word, respond with "UNTRANSLATABLE". '
        f"Respond with only the translated word and nothing else.\n\nEnglish word: {word}"
    )

def build_synonyms_prompt(synonyms, target_language):
    syn_list = ', '.join([syn for syn in synonyms if syn])
    return (
        f"Translate each of the following English words into {target_language}, using their most common, everyday meanings as would be understood by a language learner. "
        f'For any word that cannot be translated, respond with "UNTRANSLATABLE" in its place. '
        f"Respond with only the translated words, in the same order, separated by commas, and nothing else.\n\nEnglish words: {syn_list}"
    )

def translate_word(word, target_language):
    prompt = build_prompt(word, target_language)
    try:
        response = client.chat.completions.create(
            model=MODEL,
            messages=[{"role": "user", "content": prompt}],
            max_tokens=10,
            temperature=0.2,
        )
        result = response.choices[0].message.content.strip()
        return result
    except Exception as e:
        print(f"[API ERROR] {word}: {e}")
        return None

def translate_synonyms(synonyms, target_language):
    if not synonyms or all(s is None for s in synonyms):
        return [None] * len(synonyms)
    # Only translate non-null synonyms
    to_translate = [syn for syn in synonyms if syn]
    prompt = build_synonyms_prompt(to_translate, target_language)
    try:
        response = client.chat.completions.create(
            model=MODEL,
            messages=[{"role": "user", "content": prompt}],
            max_tokens=30,
            temperature=0.2,
        )
        translated = [w.strip() for w in response.choices[0].message.content.strip().split(",")]
        # Fill in nulls in original positions
        out = []
        idx = 0
        for syn in synonyms:
            if syn:
                out.append(translated[idx] if idx < len(translated) else None)
                idx += 1
            else:
                out.append(None)
        return out
    except Exception as e:
        print(f"[API ERROR] synonyms {synonyms}: {e}")
        return [None] * len(synonyms)

# =========== MAIN LOOP WITH CHECKPOINTING ===========

def save_checkpoint(results, errors, idx):
    with open(CHECKPOINT_FILE, "w", encoding="utf-8") as f:
        json.dump({
            "results": results,
            "errors": errors,
            "last_idx": idx
        }, f, ensure_ascii=False, indent=2)
    print(f"[Checkpoint] Saved at index {idx}")

def load_checkpoint():
    if os.path.exists(CHECKPOINT_FILE):
        with open(CHECKPOINT_FILE, "r", encoding="utf-8") as f:
            cp = json.load(f)
        print(f"[Resume] Loaded checkpoint at index {cp['last_idx']}")
        return cp["results"], cp["errors"], cp["last_idx"]
    return [], [], 0

def main():
    with open(INPUT_FILE, "r", encoding="utf-8") as f:
        master_dict = json.load(f)

    results, errors, start_idx = load_checkpoint()

    for idx in range(start_idx, len(master_dict)):
        entry = master_dict[idx]
        entry_id = entry["id"]
        word = entry["word"]
        pos = entry.get("part_of_speech")
        synonyms = entry.get("synonyms", [None, None, None])

        out_entry = {"id": entry_id, "word": None, "synonyms": [None, None, None], "part_of_speech": pos}

        # Translate main word
        trans_word = translate_word(word, TARGET_LANGUAGE)
        if not trans_word or trans_word.upper() == "UNTRANSLATABLE":
            errors.append({"id": entry_id, "word": word, "type": "word", "reason": trans_word})
            print(f"[Error] Word '{word}' (id={entry_id}) not translatable.")
        else:
            out_entry["word"] = trans_word

        # Translate synonyms if not all null
        if any(synonyms):
            trans_syns = translate_synonyms(synonyms, TARGET_LANGUAGE)
            for i, tsyn in enumerate(trans_syns):
                if tsyn is None or tsyn.upper() == "UNTRANSLATABLE":
                    errors.append({"id": entry_id, "word": synonyms[i], "type": "synonym", "which": i, "reason": tsyn})
            out_entry["synonyms"] = trans_syns

        results.append(out_entry)

        # Progress display & checkpoint
        if idx % CHECKPOINT_INTERVAL == 0 and idx != start_idx:
            save_checkpoint(results, errors, idx)
            print(f"Progress: {idx}/{len(master_dict)} ({100 * idx // len(master_dict)}%)")

        time.sleep(SLEEP)  # Avoid rate limits

    # Final save
    with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
        json.dump(results, f, ensure_ascii=False, indent=2)
    with open(ERROR_FILE, "w", encoding="utf-8") as f:
        json.dump(errors, f, ensure_ascii=False, indent=2)
    print(f"Done! Translated {len(results)} words. Errors: {len(errors)} (see {ERROR_FILE})")

    # Remove checkpoint if finished
    if os.path.exists(CHECKPOINT_FILE):
        os.remove(CHECKPOINT_FILE)

if __name__ == "__main__":
    main()
