from fastapi import HTTPException
from datetime import datetime
from sqlalchemy.orm import Session

from app.domains.appointments.models import TutoringBookings


def verify_event(
    start: datetime, 
    end:datetime, 
    now:datetime, 
    db: Session, 
    clerk_id: str
):

    if end <= start:
        raise HTTPException(status_code=400, detail="Invalid session duration.")
    if start <= now:
        raise HTTPException(status_code=400, detail="Session must be scheduled in the future.")

    query = db.query(TutoringBookings).filter(
        TutoringBookings.clerk_id == clerk_id,
        TutoringBookings.status.notin_(["CANCELLED", "REJECTED"]),
        TutoringBookings.start_time < end,
        TutoringBookings.end_time > start
    )

    if query.first():
        raise HTTPException(status_code=409, detail="This time conflicts with an existing tutoring session.")
        