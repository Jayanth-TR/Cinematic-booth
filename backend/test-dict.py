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
    response = client.models.generate_image(
        model="imagen-4.0-generate-001",
        prompt="A photo of a person",
        config={
            "number_of_images": 1,
            "aspect_ratio": "3:4",
            "output_mime_type": "image/jpeg",
            "person_generation": "ALLOW_ADULT",
            "reference_images": [
                {
                    "reference_id": 1,
                    "reference_type": "SUBJECT",
                    "reference_image": {
                        "image": {
                            "image_bytes": dummy_bytes,
                            "mime_type": "image/png"
                        }
                    }
                }
            ]
        }
    )
    print("SUCCESS")
except Exception as e:
    import traceback
    traceback.print_exc()
