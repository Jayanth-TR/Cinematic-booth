import os
import io
import re
import json
import sqlite3
import base64
import time
import uuid
from datetime import datetime
from typing import Optional
from PIL import Image, ImageOps
import cloudinary
import cloudinary.uploader
import qrcode
from fastapi import FastAPI, HTTPException, Request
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

# Ensure output and dslr directories exist before mounting
os.makedirs("output", exist_ok=True)
app.mount("/output", StaticFiles(directory="output"), name="output")

DSLR_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "dslr"))
os.makedirs(DSLR_DIR, exist_ok=True)
app.mount("/dslr", StaticFiles(directory=DSLR_DIR), name="dslr")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

api_key = os.getenv("VITE_GEMINI_API_KEY") or os.getenv("GEMINI_API_KEY")
client = genai.Client(api_key=api_key)

cloudinary.config(
    cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
    api_key=os.getenv("CLOUDINARY_API_KEY"),
    api_secret=os.getenv("CLOUDINARY_API_SECRET"),
    secure=True,
)

def upload_to_cloudinary(filepath: str) -> str:
    upload_preset = os.getenv("CLOUDINARY_UPLOAD_PRESET")
    if upload_preset:
        res = cloudinary.uploader.unsigned_upload(
            filepath,
            upload_preset,
            folder="final-images",
            resource_type="image",
        )
    else:
        res = cloudinary.uploader.upload(
            filepath,
            folder="final-images",
            resource_type="image",
        )
    return res["secure_url"]

def make_qr_data_url(target_url: str) -> str:
    qr = qrcode.QRCode(version=1, box_size=8, border=2)
    qr.add_data(target_url)
    qr.make(fit=True)
    img = qr.make_image(fill_color="#18110D", back_color="#FFFFFF").convert("RGB")
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode("utf-8")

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
def generate_final_image(req: ImageRequest, request: Request):
    try:
        b64_image_data = clean_base64(req.base64Image)

        if req.prompt:
            subject_phrase = "the exact same person from the attached reference photo"
            body_prompt = req.prompt.replace("[subject from reference photo]", subject_phrase)
        else:
            body_prompt = f"A high-quality, photorealistic portrait of the exact same person from the attached reference photo. Theme: {req.themeTitle}. Scenario: {req.themeDesc}. The person is wearing clothing that perfectly matches the theme, and is situated in a highly detailed, cinematic environment fitting the scenario."

        final_prompt = (
            "NATURAL PHOTOGRAPHIC REALISM & STRICT IDENTITY LOCK: Using the attached reference photo (Image 1), "
            "place THIS EXACT REAL PERSON into the scene while keeping their appearance as original and natural as possible. "
            "Preserve their exact face, natural skin texture, pores, bone structure, eyes, eyebrows, nose, lips, jawline, "
            "skin tone, hairstyle, facial hair, glasses (if worn), and natural expression from Image 1. "
            "Do NOT over-process, airbrush, beautify, smooth skin, or make the image look overly AI-generated or CGI. "
            + body_prompt
            + " Shot on a real 35mm DSLR camera on an actual movie set, natural unretouched human skin, realistic lighting, "
              "authentic proportions, sharp focus on the face, no artificial glow, no plastic look, no blur."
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
                            temperature=0.25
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

            candidate = response.candidates[0]
            content = getattr(candidate, 'content', None)
            parts = getattr(content, 'parts', None) if content else None
            if not parts:
                finish_reason = getattr(candidate, 'finish_reason', 'UNKNOWN')
                raise Exception(f"Model returned no image (finish_reason: {finish_reason}). Please try again.")

            found_image_data = None
            for part in parts:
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

        # Enforce exact 4x6 portrait (2:3 aspect ratio, 1200x1800) on the saved output
        raw_bytes = base64.b64decode(b64)
        with Image.open(io.BytesIO(raw_bytes)) as img:
            img = ImageOps.exif_transpose(img).convert("RGB")
            img_4x6 = ImageOps.fit(img, (1200, 1800), method=Image.Resampling.LANCZOS, centering=(0.5, 0.35))
            img_4x6.save(filepath, format="JPEG", quality=95)
        
        print(f"Saved generated image to {filepath}")

        cloudinary_url = ""
        qr_code_url = ""
        try:
            cloudinary_url = upload_to_cloudinary(filepath)
            qr_code_url = make_qr_data_url(cloudinary_url)
            print(f"Uploaded to Cloudinary: {cloudinary_url}")
        except Exception as cloud_err:
            print(f"[WARN] Cloudinary upload failed: {cloud_err}")

        save_metadata_entry(filename, {
            "userName": req.userName or "",
            "userPhone": req.userPhone or "",
            "themeTitle": req.themeTitle,
            "gender": req.gender or "",
            "cloudinaryUrl": cloudinary_url,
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
            "imageUrl": f"/output/{filename}",
            "cloudinaryUrl": cloudinary_url,
            "qrCodeUrl": qr_code_url,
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
def list_generated_images(request: Request):
    try:
        base_url = str(request.base_url).rstrip("/")
        output_dir = "output"
        os.makedirs(output_dir, exist_ok=True)
        metadata = load_metadata()
        files = []
        for fname in os.listdir(output_dir):
            if fname.lower().endswith((".jpg", ".jpeg", ".png")):
                fpath = os.path.join(output_dir, fname)
                mtime = os.path.getmtime(fpath)
                meta = metadata.get(fname, {})
                cloud_url = meta.get("cloudinaryUrl", "")
                files.append({
                    "filename": fname,
                    "imageUrl": f"/output/{fname}",
                    "cloudinaryUrl": cloud_url,
                    "qrCodeUrl": make_qr_data_url(cloud_url) if cloud_url else "",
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


@app.post("/api/images/{filename}/qr")
def get_or_create_image_qr(filename: str):
    try:
        safe_name = os.path.basename(filename)
        fpath = os.path.join("output", safe_name)
        if not os.path.isfile(fpath):
            raise HTTPException(status_code=404, detail="Generated image not found")

        metadata = load_metadata()
        entry = metadata.get(safe_name, {})
        cloud_url = entry.get("cloudinaryUrl", "")
        if not cloud_url:
            cloud_url = upload_to_cloudinary(fpath)
            entry["cloudinaryUrl"] = cloud_url
            save_metadata_entry(safe_name, entry)

        qr_code_url = make_qr_data_url(cloud_url)
        return {"filename": safe_name, "cloudinaryUrl": cloud_url, "qrCodeUrl": qr_code_url}
    except HTTPException:
        raise
    except Exception as e:
        print("QR generation error:", e)
        raise HTTPException(status_code=500, detail=str(e))


def row_to_guest(row: sqlite3.Row, base_url: str = "http://localhost:8000") -> dict:
    img_name = row["image_filename"] or ""
    return {
        "id": row["id"],
        "name": row["name"],
        "phone": row["phone"],
        "gender": row["gender"],
        "themeTitle": row["theme_title"] or "",
        "imageFilename": img_name,
        "imageUrl": f"/output/{img_name}" if img_name else "",
        "createdAt": row["created_at"],
        "updatedAt": row["updated_at"],
    }


@app.post("/api/guests")
def create_guest(guest: GuestCreate, request: Request):
    try:
        base_url = str(request.base_url).rstrip("/")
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
        return {"guest": row_to_guest(row, base_url)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/guests")
def list_guests(request: Request):
    try:
        base_url = str(request.base_url).rstrip("/")
        conn = get_db_connection()
        rows = conn.execute("SELECT * FROM guests ORDER BY id DESC").fetchall()
        conn.close()
        return {"guests": [row_to_guest(r, base_url) for r in rows]}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.put("/api/guests/{guest_id}")
def update_guest(guest_id: int, guest: GuestUpdate, request: Request):
    try:
        base_url = str(request.base_url).rstrip("/")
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
        return {"guest": row_to_guest(updated, base_url)}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/dslr/latest")
def get_latest_dslr_image(request: Request, include_base64: bool = True):
    try:
        base_url = str(request.base_url).rstrip("/")
        os.makedirs(DSLR_DIR, exist_ok=True)
        candidates = []
        for fname in os.listdir(DSLR_DIR):
            if fname.lower().endswith((".jpg", ".jpeg", ".png")):
                fpath = os.path.join(DSLR_DIR, fname)
                try:
                    stat = os.stat(fpath)
                    if stat.st_size > 0:
                        candidates.append((stat.st_mtime, fname, fpath))
                except OSError:
                    continue

        if not candidates:
            return {"found": False, "dslrDir": DSLR_DIR}

        candidates.sort(key=lambda x: x[0], reverse=True)
        mtime, fname, fpath = candidates[0]

        b64_data_uri = None
        if include_base64:
            with Image.open(fpath) as img:
                img = ImageOps.exif_transpose(img).convert("RGB")
                img.thumbnail((1024, 1024), Image.Resampling.LANCZOS)
                buf = io.BytesIO()
                img.save(buf, format="JPEG", quality=92)
                b64_data_uri = "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode("utf-8")

        return {
            "found": True,
            "filename": fname,
            "mtime": mtime,
            "imageUrl": f"/dslr/{fname}",
            "base64Image": b64_data_uri,
            "dslrDir": DSLR_DIR,
        }
    except Exception as e:
        print("DSLR read error:", e)
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/dslr/images")
def list_dslr_images(request: Request):
    try:
        base_url = str(request.base_url).rstrip("/")
        os.makedirs(DSLR_DIR, exist_ok=True)
        items = []
        for fname in os.listdir(DSLR_DIR):
            if fname.lower().endswith((".jpg", ".jpeg", ".png")):
                fpath = os.path.join(DSLR_DIR, fname)
                try:
                    stat = os.stat(fpath)
                    if stat.st_size > 0:
                        items.append({
                            "filename": fname,
                            "imageUrl": f"/dslr/{fname}?t={int(stat.st_mtime)}",
                            "mtime": stat.st_mtime,
                            "createdAt": datetime.fromtimestamp(stat.st_mtime).isoformat(),
                        })
                except OSError:
                    continue
        items.sort(key=lambda x: x["mtime"], reverse=True)
        return {"images": items, "dslrDir": DSLR_DIR}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/dslr/image/{filename}")
def get_dslr_image_base64(filename: str):
    try:
        safe_name = os.path.basename(filename)
        fpath = os.path.join(DSLR_DIR, safe_name)
        if not os.path.isfile(fpath):
            raise HTTPException(status_code=404, detail="DSLR image not found")

        with Image.open(fpath) as img:
            img = ImageOps.exif_transpose(img).convert("RGB")
            img.thumbnail((1024, 1024), Image.Resampling.LANCZOS)
            buf = io.BytesIO()
            img.save(buf, format="JPEG", quality=92)
            b64_data_uri = "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode("utf-8")

        return {"filename": safe_name, "base64Image": b64_data_uri}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.delete("/api/dslr/{filename}")
def delete_dslr_image(filename: str):
    try:
        safe_name = os.path.basename(filename)
        fpath = os.path.join(DSLR_DIR, safe_name)
        if not os.path.isfile(fpath):
            raise HTTPException(status_code=404, detail="DSLR image not found")
        os.remove(fpath)
        return {"deleted": True, "filename": safe_name}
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


@app.get("/api/dslr/latest")
def get_latest_dslr_image(request: Request, include_base64: bool = True):
    try:
        base_url = str(request.base_url).rstrip("/")
        os.makedirs(DSLR_DIR, exist_ok=True)
        candidates = []
        for fname in os.listdir(DSLR_DIR):
            if fname.lower().endswith((".jpg", ".jpeg", ".png")):
                fpath = os.path.join(DSLR_DIR, fname)
                try:
                    stat = os.stat(fpath)
                    if stat.st_size > 0:
                        candidates.append((stat.st_mtime, fname, fpath))
                except OSError:
                    continue

        if not candidates:
            return {"found": False, "dslrDir": DSLR_DIR}

        candidates.sort(key=lambda x: x[0], reverse=True)
        mtime, fname, fpath = candidates[0]

        b64_data_uri = None
        if include_base64:
            with Image.open(fpath) as img:
                img = ImageOps.exif_transpose(img).convert("RGB")
                img.thumbnail((1024, 1024), Image.Resampling.LANCZOS)
                buf = io.BytesIO()
                img.save(buf, format="JPEG", quality=92)
                b64_data_uri = "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode("utf-8")

        return {
            "found": True,
            "filename": fname,
            "mtime": mtime,
            "imageUrl": f"/dslr/{fname}",
            "base64Image": b64_data_uri,
            "dslrDir": DSLR_DIR,
        }
    except Exception as e:
        print("DSLR read error:", e)
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/dslr/images")
def list_dslr_images(request: Request):
    try:
        base_url = str(request.base_url).rstrip("/")
        os.makedirs(DSLR_DIR, exist_ok=True)
        items = []
        for fname in os.listdir(DSLR_DIR):
            if fname.lower().endswith((".jpg", ".jpeg", ".png")):
                fpath = os.path.join(DSLR_DIR, fname)
                try:
                    stat = os.stat(fpath)
                    if stat.st_size > 0:
                        items.append({
                            "filename": fname,
                            "imageUrl": f"/dslr/{fname}?t={int(stat.st_mtime)}",
                            "mtime": stat.st_mtime,
                            "createdAt": datetime.fromtimestamp(stat.st_mtime).isoformat(),
                        })
                except OSError:
                    continue
        items.sort(key=lambda x: x["mtime"], reverse=True)
        return {"images": items, "dslrDir": DSLR_DIR}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/dslr/image/{filename}")
def get_dslr_image_base64(filename: str):
    try:
        safe_name = os.path.basename(filename)
        fpath = os.path.join(DSLR_DIR, safe_name)
        if not os.path.isfile(fpath):
            raise HTTPException(status_code=404, detail="DSLR image not found")

        with Image.open(fpath) as img:
            img = ImageOps.exif_transpose(img).convert("RGB")
            img.thumbnail((1024, 1024), Image.Resampling.LANCZOS)
            buf = io.BytesIO()
            img.save(buf, format="JPEG", quality=92)
            b64_data_uri = "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode("utf-8")

        return {"filename": safe_name, "base64Image": b64_data_uri}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.delete("/api/dslr/{filename}")
def delete_dslr_image(filename: str):
    try:
        safe_name = os.path.basename(filename)
        fpath = os.path.join(DSLR_DIR, safe_name)
        if not os.path.isfile(fpath):
            raise HTTPException(status_code=404, detail="DSLR image not found")
        os.remove(fpath)
        return {"deleted": True, "filename": safe_name}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
