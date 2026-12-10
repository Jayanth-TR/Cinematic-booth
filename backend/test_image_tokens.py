import os
from dotenv import load_dotenv
from google import genai
from google.genai import types
from PIL import Image
import io

load_dotenv()
api_key = os.getenv("VITE_GEMINI_API_KEY") or os.getenv("GEMINI_API_KEY")
client = genai.Client(api_key=api_key)

# We will test token counts for different image sizes
for size in [512, 256, 128]:
    # Create a dummy image of the specified size
    img = Image.new('RGB', (size, size), color = 'white')
    img_byte_arr = io.BytesIO()
    img.save(img_byte_arr, format='JPEG')
    img_bytes = img_byte_arr.getvalue()
    
    # Check token counts
    try:
        response = client.models.count_tokens(
            model="gemini-2.5-flash-image",
            contents=[
                "Transform the person in the image. Theme: Medieval Kingdom. Keep face exactly same. Vertical full-body photorealistic shot.",
                types.Part.from_bytes(data=img_bytes, mime_type="image/jpeg")
            ]
        )
        print(f"Resolution: {size}x{size} | Prompt text + Image Tokens: {response.total_tokens}")
    except Exception as e:
        print(f"Error for size {size}: {e}")
