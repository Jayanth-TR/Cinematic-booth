import os
import base64
from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv()
api_key = os.getenv("VITE_GEMINI_API_KEY") or os.getenv("GEMINI_API_KEY")
client = genai.Client(api_key=api_key)

dummy_bytes = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=")
prompt = "Transform person into: Wild West Explorer - Cowboy fashion, old frontier towns, cinematic western atmosphere.. Keep face same. Full-body photorealistic shot."

print("Testing generate_content with gemini-3.1-flash-image...")
response = client.models.generate_content(
    model="gemini-3.1-flash-image",
    contents=[
        prompt,
        types.Part.from_bytes(data=dummy_bytes, mime_type="image/jpeg")
    ]
)

print("Response candidates:", len(response.candidates))
if len(response.candidates) > 0:
    for cand in response.candidates:
        print("Finish reason:", cand.finish_reason)
        if cand.content:
            for part in cand.content.parts:
                if part.text:
                    print("TEXT:", part.text)
                elif part.inline_data:
                    print("INLINE_DATA size:", len(part.inline_data.data))
                else:
                    print("OTHER PART:", part)
