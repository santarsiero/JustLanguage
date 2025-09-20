import json

# ==== CONFIGURATION ====
LANG_CODE = "pt"  # "es", "it", etc.

# File name templates (edit these if your pattern is different)
GPT_FILE = f"2_gpt_words_{LANG_CODE}.json"
DEEPL_FILE = f"2_deepl_definitions_{LANG_CODE}.json"
GOOGLE_FILE = f"2_google_forms_{LANG_CODE}.json"
OUTPUT_FILE = f"2_dictionary_{LANG_CODE}_final.json"

# ==== LOAD FILES ====
with open(GPT_FILE, "r", encoding="utf-8") as f:
    gpt_words = {entry["id"]: entry for entry in json.load(f)}
with open(DEEPL_FILE, "r", encoding="utf-8") as f:
    deepl_defs = {entry["id"]: entry for entry in json.load(f)}
with open(GOOGLE_FILE, "r", encoding="utf-8") as f:
    google_forms = {entry["id"]: entry for entry in json.load(f)}

merged = []
missing = []

# Use IDs from gpt_words (assuming all APIs processed the same IDs)
for id_ in gpt_words:
    entry = {"id": id_}
    # --- GPT fields ---
    gpt = gpt_words[id_]
    entry["word"] = gpt.get("word")
    entry["synonyms"] = gpt.get("synonyms")
    entry["part_of_speech"] = gpt.get("part_of_speech")

    # --- DeepL fields ---
    d = deepl_defs.get(id_)
    if d:
        entry["definition"] = d.get("definition")
        entry["definition_learner"] = d.get("definition_learner")
        entry["examples"] = d.get("examples")
    else:
        missing.append({"id": id_, "file": "deepl"})

    # --- Google fields ---
    g = google_forms.get(id_)
    if g:
        entry["forms"] = g.get("forms")
        # Optionally: keep part_of_speech from google_forms if gpt_words didn’t have it
        if not entry["part_of_speech"]:
            entry["part_of_speech"] = g.get("part_of_speech")
    else:
        missing.append({"id": id_, "file": "google"})

    merged.append(entry)

# ==== SAVE MERGED OUTPUT ====
with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
    json.dump(merged, f, ensure_ascii=False, indent=2)

# ==== Report missing IDs if any ====
if missing:
    print(f"WARNING: {len(missing)} missing entries. See below:")
    for m in missing:
        print(m)
else:
    print("All entries merged successfully!")

print(f"Final merged dictionary saved as {OUTPUT_FILE}.")
