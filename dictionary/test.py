import os
import requests

API_KEY = os.getenv("GOOGLE_API_KEY")
GOOGLE_URL = "https://translation.googleapis.com/language/translate/v2"

if not API_KEY:
    print("Error: GOOGLE_API_KEY environment variable not set.")
    exit(1)

text_to_translate = "Hello, how are you?"
target_lang = "de"  # Change to "de" for German, "es" for Spanish, etc.

params = {
    "q": text_to_translate,
    "target": target_lang,
    "format": "text",
    "key": API_KEY
}

try:
    response = requests.get(GOOGLE_URL, params=params, timeout=10)
    response.raise_for_status()
    data = response.json()
    translation = data["data"]["translations"][0]["translatedText"]
    print(f"Original: {text_to_translate}")
    print(f"Translated: {translation}")
except Exception as e:
    print("Google Translate API error:", e)
    print("Response content:", getattr(e, 'response', None))
