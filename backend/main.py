import os
import re
import json
import sqlite3
import base64
import time
import uuid
from datetime import datetime
from typing import Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from dotenv import load_dotenv
# pyrefly: ignore [missing-import]
from google import genai
# pyrefly: ignore [missing-import]
from google.genai import types

load_dotenv()

app = FastAPI()

# Ensure output directory exists before mounting
os.makedirs("output", exist_ok=True)
app.mount("/output", StaticFiles(directory="output"), name="output")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

api_key = os.getenv("VITE_GEMINI_API_KEY") or os.getenv("GEMINI_API_KEY")
client = genai.Client(api_key=api_key)

class ImageRequest(BaseModel):
    base64Image: str
    themeTitle: str
    themeDesc: str = ""
    prompt: Optional[str] = None
    userName: Optional[str] = None
    userPhone: Optional[str] = None
    gender: Optional[str] = None
    guestId: Optional[int] = None

class GuestCreate(BaseModel):
    name: str
    phone: str
    gender: str = "Male"

class GuestUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    gender: Optional[str] = None
    themeTitle: Optional[str] = None

DB_PATH = "booth.db"

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS guests (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            phone TEXT NOT NULL,
            gender TEXT DEFAULT 'Male',
            theme_title TEXT DEFAULT '',
            image_filename TEXT DEFAULT '',
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        )
    """)
    conn.commit()
    conn.close()

init_db()

METADATA_PATH = os.path.join("output", "metadata.json")

def load_metadata() -> dict:
    if os.path.exists(METADATA_PATH):
        try:
            with open(METADATA_PATH, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            return {}
    return {}

def save_metadata_entry(filename: str, entry: dict):
    data = load_metadata()
    data[filename] = entry
    with open(METADATA_PATH, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)

def clean_and_decode_base64(b64_string: str) -> bytes:
    cleaned = re.sub(r'^data:image\/\w+;base64,', '', b64_string)
    return base64.b64decode(cleaned)

def clean_base64(b64_string: str) -> str:
    return re.sub(r'^data:image\/\w+;base64,', '', b64_string)

@app.post("/api/generate-image")
def generate_final_image(req: ImageRequest):
    try:
        b64_image_data = clean_base64(req.base64Image)

        if req.prompt:
            subject_phrase = "the exact same person from the attached reference photo"
            body_prompt = req.prompt.replace("[subject from reference photo]", subject_phrase)
        else:
            body_prompt = f"A high-quality, photorealistic portrait of the exact same person from the attached reference photo. Theme: {req.themeTitle}. Scenario: {req.themeDesc}. The person is wearing clothing that perfectly matches the theme, and is situated in a highly detailed, cinematic environment fitting the scenario."

        final_prompt = (
            "STRICT FACE & IDENTITY LOCK: Using the attached reference photo (Image 1) as the exact facial identity source, "
            "generate a portrait of THIS EXACT SAME PERSON. You MUST preserve their exact face, bone structure, eyes, eyebrows, "
            "nose, lips, jawline, skin tone, hair, facial hair, and glasses (if worn in Image 1). "
            "Do NOT invent a new face, do NOT blend with any celebrity or movie actor's face, and do NOT change their facial features. "
            + body_prompt
            + " Frame the portrait so the person's face is clearly visible, well-lit, and unmistakably identical to Image 1, "
              "with sharp focus on the face, crystal-clear facial details, no film grain, no noise, no blur."
        )
        
        print("\n" + "="*50)
        print(f"[INFO] SENDING PROMPT TO IMAGEN:")
        print(f"--> {final_prompt}")
        print("="*50 + "\n")
        import time
        start_time = time.time()
        start_dt = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        print(f"Generation Start Time: {start_dt}")
        
        try:
            print("[INFO] Sending request to gemini-3.1-flash-image...")
            image_bytes = base64.b64decode(b64_image_data)

            max_attempts = 3
            backoff_times = [2, 4]
            response = None

            for attempt in range(max_attempts):
                try:
                    print(f"[INFO] Attempt {attempt+1}/{max_attempts} for gemini-3.1-flash-image...")
                    response = client.models.generate_content(
                        model="gemini-3.1-flash-image",
                        contents=[
                            types.Part.from_bytes(data=image_bytes, mime_type="image/jpeg"),
                            final_prompt
                        ],
                        config=types.GenerateContentConfig(
                            temperature=0.35
                        )
                    )
                    break
                except Exception as api_err:
                    print(f"[WARN] API Error on attempt {attempt+1}: {api_err}")
                    if attempt < max_attempts - 1:
                        sleep_time = backoff_times[attempt]
                        print(f"Retrying in {sleep_time} seconds...")
                        time.sleep(sleep_time)
                    else:
                        raise api_err

            elapsed_time = time.time() - start_time
            end_dt = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            print(f"Generation End Time: {end_dt}")
            print(f"Generation completed using gemini-3.1-flash-image in {elapsed_time:.2f} seconds")

            if not response or not response.candidates or len(response.candidates) == 0:
                raise Exception("No candidates generated in response.")

            found_image_data = None
            for part in response.candidates[0].content.parts:
                if getattr(part, 'inline_data', None):
                    found_image_data = part.inline_data.data
                    break

            if not found_image_data:
                raise Exception("No inline_data found in the generated response parts.")

            b64 = base64.b64encode(found_image_data).decode('utf-8')

        except Exception as e:
            import traceback
            traceback.print_exc()
            print(f"[ERROR] generate_content failed: {str(e)}")
            raise Exception(f"generate_content failed: {str(e)}")
            
        output_dir = "output"
        os.makedirs(output_dir, exist_ok=True)
        filename = datetime.now().strftime("%Y%m%d_%H%M%S") + ".jpg"
        filepath = os.path.join(output_dir, filename)
        
        with open(filepath, "wb") as f:
            f.write(base64.b64decode(b64))
        
        print(f"Saved generated image to {filepath}")

        save_metadata_entry(filename, {
            "userName": req.userName or "",
            "userPhone": req.userPhone or "",
            "themeTitle": req.themeTitle,
            "gender": req.gender or "",
            "createdAt": datetime.now().isoformat()
        })

        now_iso = datetime.now().isoformat()
        conn = get_db_connection()
        if req.guestId:
            conn.execute(
                """
                UPDATE guests
                SET theme_title = ?, image_filename = ?, updated_at = ?
                WHERE id = ?
                """,
                (req.themeTitle, filename, now_iso, req.guestId),
            )
        elif req.userName or req.userPhone:
            conn.execute(
                """
                INSERT INTO guests (name, phone, gender, theme_title, image_filename, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (req.userName or "Guest", req.userPhone or "", req.gender or "Male", req.themeTitle, filename, now_iso, now_iso),
            )
        conn.commit()
        conn.close()
        
        prompt_tokens = 0
        candidates_tokens = 0
        total_tokens = 0
        print(f"[INFO] Tokens used: Prompt: {prompt_tokens} | Candidates: {candidates_tokens} | Total: {total_tokens}")
        
        return {
            "imageUrl": f"http://localhost:8000/output/{filename}",
            "geminiProcessingTime": elapsed_time,
            "usage": {
                "promptTokens": prompt_tokens,
                "candidatesTokens": candidates_tokens,
                "totalTokens": total_tokens
            }
        }
    except Exception as e:
        print("Image Generation Error:", e)
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/images")
def list_generated_images():
    try:
        output_dir = "output"
        os.makedirs(output_dir, exist_ok=True)
        metadata = load_metadata()
        files = []
        for fname in os.listdir(output_dir):
            if fname.lower().endswith((".jpg", ".jpeg", ".png")):
                fpath = os.path.join(output_dir, fname)
                mtime = os.path.getmtime(fpath)
                meta = metadata.get(fname, {})
                files.append({
                    "filename": fname,
                    "imageUrl": f"http://localhost:8000/output/{fname}",
                    "userName": meta.get("userName", ""),
                    "userPhone": meta.get("userPhone", ""),
                    "themeTitle": meta.get("themeTitle", ""),
                    "gender": meta.get("gender", ""),
                    "createdAt": meta.get("createdAt") or datetime.fromtimestamp(mtime).isoformat(),
                    "_mtime": mtime,
                })
        files.sort(key=lambda x: x["_mtime"], reverse=True)
        for item in files:
            item.pop("_mtime", None)
        return {"images": files}
    except Exception as e:
        print("Error listing images:", e)
        raise HTTPException(status_code=500, detail=str(e))


def row_to_guest(row: sqlite3.Row) -> dict:
    img_name = row["image_filename"] or ""
    return {
        "id": row["id"],
        "name": row["name"],
        "phone": row["phone"],
        "gender": row["gender"],
        "themeTitle": row["theme_title"] or "",
        "imageFilename": img_name,
        "imageUrl": f"http://localhost:8000/output/{img_name}" if img_name else "",
        "createdAt": row["created_at"],
        "updatedAt": row["updated_at"],
    }


@app.post("/api/guests")
def create_guest(guest: GuestCreate):
    try:
        now_iso = datetime.now().isoformat()
        conn = get_db_connection()
        cur = conn.execute(
            """
            INSERT INTO guests (name, phone, gender, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?)
            """,
            (guest.name.strip(), guest.phone.strip(), guest.gender or "Male", now_iso, now_iso),
        )
        guest_id = cur.lastrowid
        conn.commit()
        row = conn.execute("SELECT * FROM guests WHERE id = ?", (guest_id,)).fetchone()
        conn.close()
        return {"guest": row_to_guest(row)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/guests")
def list_guests():
    try:
        conn = get_db_connection()
        rows = conn.execute("SELECT * FROM guests ORDER BY id DESC").fetchall()
        conn.close()
        return {"guests": [row_to_guest(r) for r in rows]}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.put("/api/guests/{guest_id}")
def update_guest(guest_id: int, guest: GuestUpdate):
    try:
        conn = get_db_connection()
        existing = conn.execute("SELECT * FROM guests WHERE id = ?", (guest_id,)).fetchone()
        if not existing:
            conn.close()
            raise HTTPException(status_code=404, detail="Guest not found")

        new_name = guest.name.strip() if guest.name is not None else existing["name"]
        new_phone = guest.phone.strip() if guest.phone is not None else existing["phone"]
        new_gender = guest.gender if guest.gender is not None else existing["gender"]
        new_theme = guest.themeTitle if guest.themeTitle is not None else existing["theme_title"]
        now_iso = datetime.now().isoformat()

        conn.execute(
            """
            UPDATE guests
            SET name = ?, phone = ?, gender = ?, theme_title = ?, updated_at = ?
            WHERE id = ?
            """,
            (new_name, new_phone, new_gender, new_theme, now_iso, guest_id),
        )
        conn.commit()
        updated = conn.execute("SELECT * FROM guests WHERE id = ?", (guest_id,)).fetchone()
        conn.close()
        return {"guest": row_to_guest(updated)}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.delete("/api/guests/{guest_id}")
def delete_guest(guest_id: int):
    try:
        conn = get_db_connection()
        existing = conn.execute("SELECT * FROM guests WHERE id = ?", (guest_id,)).fetchone()
        if not existing:
            conn.close()
            raise HTTPException(status_code=404, detail="Guest not found")

        conn.execute("DELETE FROM guests WHERE id = ?", (guest_id,))
        conn.commit()
        conn.close()
        return {"deleted": True, "id": guest_id}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
