import requests
import json

API_KEY = "AIzaSyBTspxnN8TpmM6YWX3EHVot06FVxy9F4Qg"  # Replace with your actual key

def google_translate(text, target_language="es"):
    url = "https://translation.googleapis.com/language/translate/v2"
    params = {
        "q": text,
        "target": target_language,
        "format": "text",
        "key": API_KEY
    }
    response = requests.get(url, params=params)
    if response.status_code == 200:
        data = response.json()
        return data["data"]["translations"][0]["translatedText"]
    else:
        print(f"Error translating '{text}': {response.text}")
        return text  # fallback: keep the original

INPUT_FILE = "spanish_dictionary_merged.json"
OUTPUT_FILE = "spanish_dictionary_with_forms.json"

with open(INPUT_FILE, "r", encoding="utf-8") as f:
    dictionary = json.load(f)

count = 0

for entry in dictionary:
    forms = entry.get("forms", {})
    for key, val in forms.items():
        if val:  # Only translate if not None or empty
            translated_val = google_translate(val, target_language="es")
            if translated_val != val:
                count += 1
                print(f"Translated '{val}' -> '{translated_val}' for word id {entry['id']}")
            forms[key] = translated_val
    entry["forms"] = forms

with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
    json.dump(dictionary, f, ensure_ascii=False, indent=2)

print(f"\nDone! Translated {count} forms. Output saved to {OUTPUT_FILE}")
