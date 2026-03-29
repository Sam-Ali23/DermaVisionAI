import os
import shutil
from uuid import uuid4

from fastapi import FastAPI, File, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from dotenv import load_dotenv

from .inference import predict_case
from .segmentation_inference import run_segmentation

load_dotenv()

UPLOAD_DIR = os.getenv("UPLOAD_DIR", "./uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

app = FastAPI(
    title="Skin AI API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")


@app.get("/")
def root():
    return {"message": "Skin AI API is running"}


@app.get("/health")
def health():
    return {"status": "ok", "message": "Skin AI backend is running"}


@app.post("/predict")
async def predict(
    file: UploadFile = File(...),
    age: int = Form(...),
    sex: str = Form(...),
    location: str = Form(...),
):
    try:
        ext = os.path.splitext(file.filename)[1].lower()

        if ext not in [".jpg", ".jpeg", ".png", ".bmp", ".webp"]:
            return JSONResponse(
                status_code=400,
                content={"error": "Unsupported file type"}
            )

        unique_name = f"{uuid4().hex}{ext}"
        file_path = os.path.join(UPLOAD_DIR, unique_name)

        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        cls_result = predict_case(
            image_path=file_path,
            age=age,
            sex=sex,
            location=location
        )

        seg_result = run_segmentation(
            image_path=file_path,
            output_dir=UPLOAD_DIR
        )

        result = {
            "lesion_type": cls_result["lesion_type"],
            "lesion_confidence": cls_result["lesion_confidence"],
            "binary_prediction": cls_result["binary_prediction"],
            "binary_confidence": cls_result["binary_confidence"],
            "input_age": age,
            "input_sex": sex,
            "input_location": location,
            "filename": file.filename,
            "original_image_url": f"http://127.0.0.1:8000/uploads/{unique_name}",
            "mask_url": f"http://127.0.0.1:8000/uploads/{seg_result['mask_filename']}",
            "overlay_url": f"http://127.0.0.1:8000/uploads/{seg_result['overlay_filename']}",
        }

        return JSONResponse(content=result)

    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"error": str(e)}
        )