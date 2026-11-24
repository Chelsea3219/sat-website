from fastapi import HTTPException
from datetime import datetime

from app.domains.appointments.services.duration import calculate_duration_min, duration_to_session
from app.domains.appointments.schemas import EventInformation



def verify_event(start: datetime, end:datetime, now:datetime):

    if end <= start:
        raise HTTPException(status_code=400, detail="Invalid session duration.")
    if start <= now:
        raise HTTPException(status_code=400, detail="Session must be scheduled in the future.")

    #TODO verify that the event does not concides with others 
        