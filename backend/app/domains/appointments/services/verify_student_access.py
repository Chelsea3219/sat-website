from fastapi import HTTPException
from datetime import datetime

from app.domains.appointments.services.duration import calculate_duration_min, duration_to_session
from app.domains.appointments.schemas import EventInformation



def verify_student_access(student_access:dict, event_credit:int, available_credit:int):
    if student_access["status"] == "inactive":
        raise HTTPException(status_code=409, detail="Inactive Subscription.")
    elif student_access["can_book"] == False or event_credit > available_credit:
        raise HTTPException(status_code=409, detail="Insufficient available credits.")
    elif student_access["days_remaining"] <= 0:
        raise HTTPException(status_code=403, detail="Subscription expired.")