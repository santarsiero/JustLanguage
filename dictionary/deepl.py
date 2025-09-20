import os
import json
import requests
import time

# ========== CONFIGURATION ==========
INPUT_FILE = "extra_defs_en.json"
OUTPUT_FILE = "2_deepl_definitions_pt.json"      # change "_fr" for your target language
ERROR_FILE = "deepl_translation_errors_pt.json"
CHECKPOINT_FILE = "deepl_checkpoint_pt.json"
DEEPL_API_KEY = os.getenv("DEEPL_API_KEY")
TARGET_LANG = "PT"   # "ES" for Spanish, "IT" for Italian, "DE" for German, etc.
BATCH_SIZE = 50
CHECKPOINT_INTERVAL = 100  # Save every N entries

DEEPL_URL = "https://api.deepl.com/v2/translate"

if not DEEPL_API_KEY:
    print("Error: DEEPL_API_KEY environment variable not set.")
    exit(1)

# ========== UTILITY FUNCTIONS ==========

def deepl_batch_translate(texts, target_lang):
    data = {
        "auth_key": DEEPL_API_KEY,
        "target_lang": target_lang,
    }
    for txt in texts:
        data.setdefault("text", []).append(txt)
    try:
        response = requests.post(DEEPL_URL, data=data)
        response.raise_for_status()
        result = response.json()
        return [item['text'] for item in result['translations']]
    except Exception as e:
        print("DEEPL API ERROR:", e)
        return None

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

# ========== MAIN TRANSLATION LOGIC ==========

def main():
    with open(INPUT_FILE, "r", encoding="utf-8") as f:
        master_dict = json.load(f)

    results, errors, start_idx = load_checkpoint()

    idx = start_idx
    while idx < len(master_dict):
        batch_entries = master_dict[idx:idx+BATCH_SIZE]
        id_batch = []
        texts_to_translate = []

        # Collect all texts (definitions and examples) in batch order
        for entry in batch_entries:
            id_batch.append(entry["id"])
            texts_to_translate.append(entry.get("definition", ""))
            texts_to_translate.append(entry.get("definition_learner", ""))
            for ex in entry.get("examples", []):
                texts_to_translate.append(ex)

        # Translate with DeepL in batch
        translations = deepl_batch_translate(texts_to_translate, TARGET_LANG)
        if translations is None:
            errors.append({
                "start_idx": idx,
                "ids": id_batch,
                "reason": "DEEPL API error"
            })
            print(f"Skipped batch at index {idx} due to API error.")
            idx += BATCH_SIZE
            continue

        # Unpack translations back into per-entry structure
        translated_idx = 0
        for i, entry in enumerate(batch_entries):
            entry_id = entry["id"]
            num_examples = len(entry.get("examples", []))
            try:
                out_entry = {
                    "id": entry_id,
                    "definition": translations[translated_idx],
                    "definition_learner": translations[translated_idx+1],
                    "examples": translations[translated_idx+2:translated_idx+2+num_examples]
                }
                results.append(out_entry)
            except Exception as e:
                errors.append({
                    "id": entry_id,
                    "reason": f"Index error or translation missing: {e}"
                })
                print(f"Error translating entry id {entry_id}: {e}")
            translated_idx += 2 + num_examples

        # Progress and checkpointing
        idx += BATCH_SIZE
        if idx % CHECKPOINT_INTERVAL == 0:
            save_checkpoint(results, errors, idx)
            print(f"Progress: {idx}/{len(master_dict)} ({100 * idx // len(master_dict)}%)")
        time.sleep(1)  # Avoid hitting rate limits

    # Save final results
    with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
        json.dump(results, f, ensure_ascii=False, indent=2)
    with open(ERROR_FILE, "w", encoding="utf-8") as f:
        json.dump(errors, f, ensure_ascii=False, indent=2)
    print(f"Done! Translated {len(results)} entries. Errors: {len(errors)} (see {ERROR_FILE})")

    # Remove checkpoint if finished
    if os.path.exists(CHECKPOINT_FILE):
        os.remove(CHECKPOINT_FILE)

if __name__ == "__main__":
    main()
