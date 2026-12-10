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
    print("Sending edit_image request...")
    response = client.models.edit_image(
        model="imagen-3.0-capability-001",
        prompt="Make this person in a cyberpunk city",
        reference_images=[
            types.SubjectReferenceImage(
                reference_id=1,
                reference_image=types.Image(
                    image_bytes=dummy_bytes
                )
            )
        ],
        config=types.EditImageConfig(
            number_of_images=1,
            output_mime_type="image/jpeg",
            person_generation="ALLOW_ADULT",
        )
    )
    print("SUCCESS")
    print("Number of images:", len(response.generated_images))
except Exception as e:
    import traceback
    traceback.print_exc()
