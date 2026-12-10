import os
import json
import base64
import requests
from dotenv import load_dotenv

load_dotenv()
api_key = os.getenv("VITE_GEMINI_API_KEY") or os.getenv("GEMINI_API_KEY")

dummy_bytes = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII="

url = f"https://generativelanguage.googleapis.com/v1beta/models/imagen-4.0-generate-001:predict?key={api_key}"

payload = {
    "instances": [
        {"prompt": "A photo of a person"}
    ],
    "parameters": {
        "sampleCount": 1,
        "personGeneration": "ALLOW_ADULT",
        "referenceImages": [
            {
                "referenceId": 1,
                "referenceType": "SUBJECT",
                "referenceImage": {
                    "image": {
                        "imageBytes": dummy_bytes,
                        "mimeType": "image/png"
                    }
                }
            }
        ]
    }
}

headers = {"Content-Type": "application/json"}

try:
    response = requests.post(url, json=payload, headers=headers)
    print(response.status_code)
    data = response.json()
    if 'predictions' in data:
        print("SUCCESS")
    else:
        print("Error:", json.dumps(data, indent=2))
except Exception as e:
    import traceback
    traceback.print_exc()
