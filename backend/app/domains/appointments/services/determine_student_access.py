from sqlalchemy.orm import Session
from datetime import datetime, date
from app.domains.appointments.schemas import IncomingUserAccess


def determine_student_access(user_access:IncomingUserAccess , db:Session):

    if not user_access: 
        return {
            "status": "inactive", 
            "can_book": False,
            "credits_remaining":0, 
            "credits_reserved": 0,
            "days_remaining":0
        }

    current_plan_end = datetime.fromisoformat(str(user_access.current_plan_end)).date()
    today = date.today()

    if user_access.current_plan_end is None:
        days_remaining = 0
    else:
        days_remaining = (current_plan_end - today).days

    # Determine subscription status 
    is_active = (user_access.status == "active" and days_remaining > 0)
    if not is_active:
        user_access.status = "inactive"
        db.commit

    # Calculate the avaliable credit for booking 
    available_credits = user_access.credits_remaining - user_access.credits_reserved
    
    return {
        "status": user_access.status,
        "can_book": (is_active and available_credits>0), 
        "credits_remaining": user_access.credits_remaining, 
        "credits_reserved": user_access.credits_reserved, 
        "days_remaining": max(0, days_remaining)
    }