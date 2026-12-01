import logging
import pprint
from datetime import datetime, UTC 
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy import and_
from sqlalchemy.orm import Session

from app.core.config import settings 
from app.core.auth import get_authenticated_clerk_id
from app.core.logging_config import setup_logging
from app.core.database import get_db

from app.domains.errors.error_handler import handle_db_errors

from app.domains.payments.models import UserAccess
from app.domains.students.models import SilverUsers
from app.domains.appointments.models import TutoringBookings, Notifications
from app.domains.appointments.schemas import EventInformation

from app.domains.students.services.fetch_student_info import fetch_student_access, fetch_student_info
from app.domains.appointments.services.duration import duration_to_session
from app.domains.appointments.services.verify_student_access import verify_student_access
from app.domains.appointments.services.determine_student_access import determine_student_access
from app.domains.appointments.services.verify_event import verify_event
from app.domains.appointments.services.notifications.sms_service import send_sms_message
from app.domains.appointments.services.notifications.email_service import send_email


setup_logging() 
logger = logging.getLogger("full-calendar")
router = APIRouter(prefix="/api/students/tutoring-sessions", tags=["appointments"])



@router.post("/schedule")
def schedule_session(event_info: EventInformation, clerk_id: str = Depends(get_authenticated_clerk_id), db: Session = Depends(get_db)):
    now = datetime.now(UTC)
    notification_type = "session_scheduled"

    #Normalize the start and end Time 
    start, end = datetime.fromisoformat(event_info.start), datetime.fromisoformat(event_info.end)

    # Validate the session
    verify_event(start, end, now, db, clerk_id)
    event_credit = duration_to_session(event_info.duration)

    # Retrieve the user's information
    user = fetch_student_info(clerk_id, db)

    # Retrieve the user's access 
    access_record = fetch_student_access(clerk_id, db)
    student_access = determine_student_access(access_record, db)
    available_credit = student_access["credits_remaining"] - student_access["credits_reserved"]
    verify_student_access(student_access, event_credit, available_credit)
    
    # 1. Save the event information in the db and update the UserAccess table 
    with handle_db_errors(db, "schedule a session and add it to the Tutoring Bookings Schedule."):
        # Check for duplicate booking/session
        existing = db.query(TutoringBookings).filter(TutoringBookings.booking_id == event_info.id).first()
        if existing:
            raise HTTPException(status_code=409, detail="Event already exists. ")

        booking_record = TutoringBookings(
            booking_id = event_info.id, 
            clerk_id = clerk_id, 
            session_duration = event_info.duration, 
            credits_used = event_credit, 
            status = "PENDING", 
            start_time= start, 
            end_time = end, 
            created_at = now, 
            updated_at = None, 
            meeting_provider = 'google_meet', 
            meeting_status = 'NOT CREATED'
        )
        db.add(booking_record)

        # Update credits_reserved
        access_record.credits_reserved += event_credit
        db.flush()
        db.commit()
        

    full_name = f"{user.first_name} {user.last_name}"
    with handle_db_errors(db, "saving the notification record in the table"):
        # 2. Set up SMS to notify the event
        # TODO fix this when the brand has been reviewed and approved
        if user.preferred_communication == 'sms':
            results = send_sms_message(notification_type, full_name, event_info, user.phone_number)
            sms_record = Notifications(
                notification_id=results["sid"], 
                booking_id=booking_record.booking_id, 
                clerk_id=clerk_id, 
                notification_type=notification_type, 
                delivery_method="sms", 
                scheduled_at=now, 
                status=""
            )
            db.add(Notifications(**sms_record))

        # 3. Send Email notification
        elif user.preferred_communication == 'email':
            results = send_email(
                notification_type, 
                "Session Scheduled", 
                full_name, 
                "PENDING",
                booking_record, 
                user.timezone, user.email
            )
            email_record = Notifications(
                notification_id=results["email_id"], 
                booking_id = booking_record.booking_id, 
                clerk_id=clerk_id, 
                notification_type=notification_type, 
                delivery_method="email", 
                scheduled_at=now, 
                status=results['status']
            )
            db.add(email_record)        
    db.commit()

    return {
        "message": "Session pending confirmation.", 
        "booking_id": event_info.id, 
        "start_time": booking_record.start_time, 
        "status": booking_record.status, 
        "credits_reserved": event_credit, 
        "available_credits": (available_credit - event_credit), 
        "meeting_url": booking_record.meeting_link
    }