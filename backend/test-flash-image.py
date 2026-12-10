import os
import base64
from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv()
api_key = os.getenv("VITE_GEMINI_API_KEY") or os.getenv("GEMINI_API_KEY")
client = genai.Client(api_key=api_key)

dummy_bytes = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=")

try:
    response = client.models.generate_content(
        model="gemini-3.1-flash-image",
        contents=[
            "Make this person in a cyberpunk city",
            types.Part.from_bytes(data=dummy_bytes, mime_type="image/jpeg")
        ]
    )
    print("SUCCESS")
    print(type(response.text), len(response.text) if response.text else "No text")
    # check if there's inline data or something
    for cand in response.candidates:
        for part in cand.content.parts:
            print("Part type:", type(part))
            if hasattr(part, 'inline_data') and part.inline_data:
                print("Got inline_data length:", len(part.inline_data.data))
except Exception as e:
    import traceback
    traceback.print_exc()
