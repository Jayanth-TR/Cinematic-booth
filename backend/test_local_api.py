import os
import time
from main import generate_final_image, ImageRequest
import json

dummy_base64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII="

req = ImageRequest(
    base64Image=f"data:image/png;base64,{dummy_base64}",
    themeTitle="Cyberpunk",
    themeDesc="A futuristic neon city"
)

try:
    print("Testing generate_final_image from main.py...")
    start = time.time()
    response = generate_final_image(req)
    end = time.time()
    print(f"Total time taken: {end - start:.2f} seconds")
    print("Response:")
    print(json.dumps(response, indent=2))
except Exception as e:
    import traceback
    traceback.print_exc()
