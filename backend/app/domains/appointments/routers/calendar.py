import logging
import pprint
from datetime import datetime, UTC, timedelta
from typing import Annotated
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import select, func 
from clerk_backend_api.security.types import RequestState
from collections import defaultdict

from app.core.auth import get_authenticated_clerk_id, is_admin, require_auth
from app.core.logging_config import setup_logging
from app.core.database import get_db

from app.domains.errors.error_handler import handle_db_errors
from app.domains.students.models import SilverUsers
from app.domains.appointments.models import TutoringBookings
from app.domains.appointments.services.hours.business_hours import business_hours_utc
from app.domains.appointments.services.hours.split_time_intervals import split_time_intervals
from app.domains.appointments.services.hours import precache_business_hrs

setup_logging() 
logger = logging.getLogger("full-calendar")
router = APIRouter(prefix="/api/students/tutoring-sessions", tags=["appointments"])


@router.get("/calendar")
def display_calendar(
    state: Annotated[RequestState, Depends(require_auth)],
    clerk_id: str  = Depends(get_authenticated_clerk_id),
    db: Session = Depends(get_db)
):
    # Fetches all the sessions from the db ------------------------------------------------------------------------------------------------------------------------------------
    with handle_db_errors(db, "fetching tutoring sessions from the table"):
        statement = select(TutoringBookings, SilverUsers).outerjoin(SilverUsers, TutoringBookings.clerk_id == SilverUsers.clerk_id)
        results = db.execute(statement).all()

        all_sessions = [
            {
                "full_name" : f"{student.first_name} {student.last_name}" if student else None,
                **{c.name: getattr(session, c.name) for c in session.__table__.columns}
            }
            for session, student in results
        ] 


    # Compute the available slots by weekday and taken slots ------------------------------------------------------------------------------------------------------------------------
    # Precache UTC business slots by weekday, splitting overnight hours
    slots_by_weekday = {}
    overnight_slots_by_weekday = {}

    for day_num in range(1, 8):
        hrs = business_hours_utc(day_num)
        if not hrs:
            slots_by_weekday[day_num] = []
            overnight_slots_by_weekday[day_num] = []
            continue

        start_time, end_time = hrs["start_time"], hrs["end_time"]
        start_dt, end_dt= datetime.strptime(start_time, "%H:%M:%S"), datetime.strptime(end_time, "%H:%M:%S")

        if end_dt <= start_dt:
            # Business hours cross midnight
            slots_by_weekday[day_num] = split_time_intervals( start_time, "23:59:59")
            overnight_slots_by_weekday[day_num] = split_time_intervals( "00:00:00", end_time)
        else:
            # Business hours do not cross midnight
            slots_by_weekday[day_num] = split_time_intervals( start_time, end_time )
            overnight_slots_by_weekday[day_num] = []

    # Group taken slots by date
    taken_by_date = defaultdict(set)
    for booking in all_sessions:
        if booking["status"] not in ("CONFIRMED", "PENDING", "RESCHEDULED"):
            continue

        booking_date = booking["start_time"].date()
        time_slots = split_time_intervals(str(booking["start_time"].time()), str(booking["end_time"].time())) if booking else [] 
        taken_by_date[booking_date].update(time_slots)

    # Compute available slots 
    today_utc = datetime.now(UTC).date()
    start_date = today_utc - timedelta(days=1)
    NUM_DAYS = 62
    available_slots_by_date = {}

    for offset in range(NUM_DAYS):
        current_date = start_date + timedelta(days=offset)
        weekday = current_date.isoweekday()

        # Slots beginning on this UTC calendar date
        base_slots = slots_by_weekday[weekday].copy()

        # Add overnight slots that spill over from the previous weekday
        previous_date = current_date - timedelta(days=1)
        previous_weekday = previous_date.isoweekday()

        spillover_slots = overnight_slots_by_weekday[previous_weekday]

        base_slots.extend(spillover_slots)

        if not base_slots:
            continue

        # Remove slots occupied by bookings on this UTC calendar date
        taken_set = taken_by_date.get(current_date, set())

        available_slots_by_date[current_date.isoformat()] = [ slot for slot in base_slots if slot not in taken_set]

    # Fetches the student's sessions from the db ------------------------------------------------------------------------------------------------------------------------------------
    appointments = db.query(TutoringBookings).filter(TutoringBookings.clerk_id == clerk_id).all()
    sessions =  [
        {
            "full_name": None, 
            **{c.name: getattr(session, c.name) for c in session.__table__.columns}
        } for session in appointments 
    ]


    # Adminstrator vs Student ------------------------------------------------------------------------------------------------------------------------------------------------------
    if is_admin(state):
        return {
            "sessions": all_sessions, 
            "available_slots": available_slots_by_date
        }
    else:
        return {
            "sessions": sessions, 
            "available_slots": available_slots_by_date
        }




