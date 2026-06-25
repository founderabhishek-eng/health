@router.get("/{member_id}/heart")
def get_heart_data(member_id: int):
    return {
        "heart_rate": 72,
        "blood_pressure": "120/80"
    }