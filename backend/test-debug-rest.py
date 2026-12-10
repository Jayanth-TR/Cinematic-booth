import os
import requests
import base64
from dotenv import load_dotenv

load_dotenv()
api_key = os.getenv("VITE_GEMINI_API_KEY") or os.getenv("GEMINI_API_KEY")
dummy_bytes = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII="

url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-image:generateContent?key={api_key}"
payload = {
    "contents": [
        {
            "parts": [
                {"text": "Transform person into: Wild West Explorer - Cowboy fashion, old frontier towns, cinematic western atmosphere.. Keep face same. Full-body photorealistic shot."},
                {"inlineData": {"data": dummy_bytes, "mimeType": "image/jpeg"}}
            ]
        }
    ]
}

print("Sending REST request to gemini-3.1-flash-image:generateContent...")
response = requests.post(url, json=payload, headers={"Content-Type": "application/json"})
print("Status:", response.status_code)
try:
    data = response.json()
    if 'candidates' in data and data['candidates']:
        for i, cand in enumerate(data['candidates']):
            print(f"Candidate {i} finishReason:", cand.get("finishReason"))
            for j, part in enumerate(cand.get("content", {}).get("parts", [])):
                if "text" in part:
                    print(f"Part {j} TEXT:", part["text"][:100])
                if "inlineData" in part:
                    print(f"Part {j} INLINE_DATA size:", len(part["inlineData"]["data"]))
    else:
        print("Response:", data)
except Exception as e:
    print("Error parsing JSON:", e)
    print("Text:", response.text[:200])
