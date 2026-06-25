from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models.family import FamilyMember

router = APIRouter(prefix="/family", tags=["Family"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.get("/")
def get_family(db: Session = Depends(get_db)):
    return db.query(FamilyMember).all()


@router.get("/{member_id}")
def get_family_member(member_id: int, db: Session = Depends(get_db)):
    return db.query(FamilyMember).filter(FamilyMember.id == member_id).first()


@router.post("/")
def add_family(member: dict, db: Session = Depends(get_db)):
    new_member = FamilyMember(**member)
    db.add(new_member)
    db.commit()
    db.refresh(new_member)
    return new_member
