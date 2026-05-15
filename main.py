from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from analyzer import analyze_video
from utils import compute_sha256
from pdf_report import generate_pdf
import shutil, os
from fastapi.responses import FileResponse


app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"]
)

UPLOAD_DIR = "uploads"
REPORT_DIR = "reports"
os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(REPORT_DIR, exist_ok=True)

@app.get("/")
def root():
    return {"status": "Backend running"}

@app.post("/analyze")
async def analyze(files: list[UploadFile] = File(...)):
    results = {}
    hashes = {}

    for file in files:
        path = f"{UPLOAD_DIR}/{file.filename}"
        with open(path, "wb") as f:
            shutil.copyfileobj(file.file, f)

        hashes[file.filename] = compute_sha256(path)
        results[file.filename] = analyze_video(path)

    pdf_path = f"{REPORT_DIR}/forensic_report.pdf"
    generate_pdf(results, hashes, pdf_path)

    return {
        "summary": results,
        "pdf": "forensic_report.pdf"
    }
@app.get("/download-report")
def download_report():
    pdf_path = "reports/forensic_report.pdf"

    if not os.path.exists(pdf_path):
        return {"error": "PDF not generated yet"}

    return FileResponse(
        path=pdf_path,
        media_type="application/pdf",
        filename="forensic_report.pdf"
    )
