from pydantic import BaseModel

class FamilyMemberResponse(BaseModel):
    id: int
    name: str
    age: int
    gender: str
    weight: int
    height: int

    class Config:
        from_attributes = True