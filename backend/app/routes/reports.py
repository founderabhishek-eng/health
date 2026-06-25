"""
Reports routes:
  POST /reports/upload/{family_id}  — upload file, extract text, run LLM analysis, save
  GET  /reports/{family_id}         — list all reports for a family member
  GET  /reports/detail/{report_id}  — get a single report with full analysis
  DELETE /reports/{report_id}       — delete a report
"""
import json
import os
import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models.medical_report import MedicalReport
from app.services.text_extractor import extract_text
from app.services.llm.factory import get_analyzer

router = APIRouter(prefix="/reports", tags=["Reports"])

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ── Upload & Analyse ──────────────────────────────────────────────────────────

@router.post("/upload/{family_id}")
async def upload_report(
    family_id: int,
    file: UploadFile = File(...),
    report_name: str = Form("Blood Test Report"),
    report_type: str = Form("Blood Test"),
    hospital: str = Form(None),
    doctor: str = Form(None),
    date: str = Form(None),
    notes: str = Form(None),
    db: Session = Depends(get_db),
):
    # 1. Read file bytes
    file_bytes = await file.read()
    if not file_bytes:
        raise HTTPException(status_code=400, detail="Empty file uploaded")

    # 2. Save file to disk
    safe_name = f"{uuid.uuid4()}_{file.filename}"
    save_path = UPLOAD_DIR / safe_name
    save_path.write_bytes(file_bytes)

    # 3. Extract text
    try:
        raw_text = extract_text(file_bytes, file.filename)
    except Exception as e:
        raise HTTPException(status_code=422, detail=f"Text extraction failed: {str(e)}")

    if not raw_text.strip():
        raise HTTPException(
            status_code=422,
            detail="Could not extract any text from the file. Ensure it is a readable PDF or clear image."
        )

    # 4. Run LLM analysis
    try:
        analyzer = get_analyzer()
        analysis = analyzer.analyze(raw_text)
        llm_provider = analyzer.provider_name()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"LLM analysis failed: {str(e)}")

    # 5. Save to DB
    report = MedicalReport(
        family_id=family_id,
        report_name=report_name,
        report_type=report_type,
        hospital=hospital,
        doctor=doctor,
        date=date,
        notes=notes,
        file_path=str(save_path),
        raw_text=raw_text,
        analysis_json=json.dumps(analysis),
        llm_provider=llm_provider,
    )
    db.add(report)
    db.commit()
    db.refresh(report)

    return {
        "id": report.id,
        "report_name": report.report_name,
        "llm_provider": llm_provider,
        "analysis": analysis,
    }


# ── List reports for a family member ─────────────────────────────────────────

@router.get("/{family_id}")
def get_reports(family_id: int, db: Session = Depends(get_db)):
    reports = (
        db.query(MedicalReport)
        .filter(MedicalReport.family_id == family_id)
        .order_by(MedicalReport.id.desc())
        .all()
    )
    return [
        {
            "id": r.id,
            "report_name": r.report_name,
            "report_type": r.report_type,
            "hospital": r.hospital,
            "doctor": r.doctor,
            "date": r.date,
            "llm_provider": r.llm_provider,
            # Quick summary from analysis
            "summary": _safe_analysis(r).get("summary"),
            "overall_status": _safe_analysis(r).get("overall_status"),
            "biomarker_count": len(_safe_analysis(r).get("biomarkers", [])),
        }
        for r in reports
    ]


# ── Single report detail ──────────────────────────────────────────────────────

@router.get("/detail/{report_id}")
def get_report_detail(report_id: int, db: Session = Depends(get_db)):
    report = db.query(MedicalReport).filter(MedicalReport.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")

    return {
        "id": report.id,
        "family_id": report.family_id,
        "report_name": report.report_name,
        "report_type": report.report_type,
        "hospital": report.hospital,
        "doctor": report.doctor,
        "date": report.date,
        "notes": report.notes,
        "llm_provider": report.llm_provider,
        "analysis": _safe_analysis(report),
    }


# ── Delete ────────────────────────────────────────────────────────────────────

@router.delete("/{report_id}")
def delete_report(report_id: int, db: Session = Depends(get_db)):
    report = db.query(MedicalReport).filter(MedicalReport.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    db.delete(report)
    db.commit()
    return {"message": "Report deleted"}


# ── Helpers ───────────────────────────────────────────────────────────────────

def _safe_analysis(report: MedicalReport) -> dict:
    try:
        return json.loads(report.analysis_json) if report.analysis_json else {}
    except Exception:
        return {}
