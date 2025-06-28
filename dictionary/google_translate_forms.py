import os
import json
import time
import requests

# ========== CONFIGURATION ==========
INPUT_FILE = "master_dictionary_with_ids.json"
OUTPUT_FILE = "google_forms_sv.json"
ERROR_FILE = "google_forms_errors_sv.json"
CHECKPOINT_FILE = "google_forms_checkpoint_sv.json"
API_KEY = os.getenv("GOOGLE_API_KEY")
TARGET_LANG = "sv"   # "es" for Spanish, "it" for Italian, etc. (lowercase ISO)
CHECKPOINT_INTERVAL = 100  # Save every N entries

if not API_KEY:
    print("Error: GOOGLE_API_KEY environment variable not set.")
    exit(1)

def google_translate(text, target_language):
    url = "https://translation.googleapis.com/language/translate/v2"
    params = {
        "q": text,
        "target": target_language,
        "format": "text",
        "key": API_KEY
    }
    try:
        response = requests.get(url, params=params)
        response.raise_for_status()
        data = response.json()
        return data["data"]["translations"][0]["translatedText"]
    except Exception as e:
        print(f"Google Translate API ERROR for '{text}':", e)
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

def main():
    with open(INPUT_FILE, "r", encoding="utf-8") as f:
        master_dict = json.load(f)

    results, errors, start_idx = load_checkpoint()

    for idx in range(start_idx, len(master_dict)):
        entry = master_dict[idx]
        entry_id = entry["id"]
        forms = entry.get("forms", {})
        pos = entry.get("part_of_speech")
        out_entry = {"id": entry_id, "forms": {}, "part_of_speech": pos}

        for form_key, form_val in forms.items():
            if form_val:
                translated = google_translate(form_val, TARGET_LANG)
                if translated is None or translated.lower() == form_val.lower():
                    errors.append({
                        "id": entry_id,
                        "form": form_key,
                        "original": form_val,
                        "reason": "Translation failed or unchanged"
                    })
                    out_entry["forms"][form_key] = form_val
                    print(f"[Error] {form_val} (form: {form_key}, id: {entry_id})")
                else:
                    out_entry["forms"][form_key] = translated
                    print(f"[OK] {form_val} -> {translated} (form: {form_key}, id: {entry_id})")
            else:
                out_entry["forms"][form_key] = None

        results.append(out_entry)

        if idx % CHECKPOINT_INTERVAL == 0 and idx != start_idx:
            save_checkpoint(results, errors, idx)
            print(f"Progress: {idx}/{len(master_dict)} ({100 * idx // len(master_dict)}%)")

        time.sleep(0.5)  # To avoid rate limits

    with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
        json.dump(results, f, ensure_ascii=False, indent=2)
    with open(ERROR_FILE, "w", encoding="utf-8") as f:
        json.dump(errors, f, ensure_ascii=False, indent=2)
    print(f"\nDone! Translated forms for {len(results)} entries. Errors: {len(errors)} (see {ERROR_FILE})")

    if os.path.exists(CHECKPOINT_FILE):
        os.remove(CHECKPOINT_FILE)

if __name__ == "__main__":
    main()
