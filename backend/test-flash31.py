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
    print("Testing generate_images with gemini-3.1-flash-image...")
    response = client.models.generate_images(
        model="gemini-3.1-flash-image",
        prompt="Make this person in a cyberpunk city",
        config=types.GenerateImagesConfig(
            number_of_images=1,
            aspect_ratio="3:4",
            output_mime_type="image/jpeg",
            person_generation="ALLOW_ADULT",
            reference_images=[
                types.ReferenceImage(
                    reference_id=1,
                    reference_type="SUBJECT",
                    reference_image=types.Image(
                        image_bytes=dummy_bytes,
                        mime_type="image/jpeg"
                    )
                )
            ]
        )
    )
    print("SUCCESS generate_images")
    print(len(response.generated_images[0].image.image_bytes))
except Exception as e:
    import traceback
    traceback.print_exc()

print("\n----------------\n")

try:
    print("Testing generate_content with gemini-3.1-flash-image...")
    response = client.models.generate_content(
        model="gemini-3.1-flash-image",
        contents=[
            "Make this person in a cyberpunk city",
            types.Part.from_bytes(data=dummy_bytes, mime_type="image/jpeg")
        ]
    )
    print("SUCCESS generate_content")
    for cand in response.candidates:
        for part in cand.content.parts:
            print(f"Part type: {type(part)}")
            if part.inline_data:
                print(f"Got inline_data size: {len(part.inline_data.data)}")
            if part.text:
                print(f"Got text: {part.text[:50]}")
except Exception as e:
    import traceback
    traceback.print_exc()
