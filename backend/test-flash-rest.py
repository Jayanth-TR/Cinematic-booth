import os
import json
import base64
import requests
from dotenv import load_dotenv

load_dotenv()
api_key = os.getenv("VITE_GEMINI_API_KEY") or os.getenv("GEMINI_API_KEY")

dummy_bytes = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII="

url1 = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-image:predict?key={api_key}"
url2 = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-image:generateContent?key={api_key}"

payload1 = {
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

payload2 = {
    "contents": [
        {
            "parts": [
                {"text": "A photo of a person"},
                {"inlineData": {"data": dummy_bytes, "mimeType": "image/png"}}
            ]
        }
    ]
}

headers = {"Content-Type": "application/json"}

try:
    print("Testing :predict (Imagen format)...")
    r1 = requests.post(url1, json=payload1, headers=headers)
    print("Status:", r1.status_code)
    if r1.status_code == 200:
        print("Success predict!")
    else:
        print(r1.text[:200])
except Exception as e:
    print("Error:", e)

try:
    print("\nTesting :generateContent (Gemini format)...")
    r2 = requests.post(url2, json=payload2, headers=headers)
    print("Status:", r2.status_code)
    if r2.status_code == 200:
        data = r2.json()
        print("Keys in response:", data.keys())
        if 'candidates' in data:
            for part in data['candidates'][0]['content']['parts']:
                print(part.keys())
    else:
        print(r2.text[:200])
except Exception as e:
    print("Error:", e)
