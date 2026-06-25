from sqlalchemy import Column, Integer, String, Text, ForeignKey
from app.database import Base


class MedicalReport(Base):
    __tablename__ = "medical_reports"

    id = Column(Integer, primary_key=True, index=True)
    family_id = Column(Integer, ForeignKey("family_members.id"))

    report_name = Column(String)
    report_type = Column(String)
    hospital = Column(String, nullable=True)
    doctor = Column(String, nullable=True)
    date = Column(String, nullable=True)
    notes = Column(Text, nullable=True)
    file_path = Column(String, nullable=True)

    # LLM analysis output stored as JSON string
    analysis_json = Column(Text, nullable=True)
    # Raw extracted text from the uploaded file
    raw_text = Column(Text, nullable=True)
    # Which LLM was used
    llm_provider = Column(String, nullable=True)
