

import logging
import pprint
from datetime import datetime, UTC 
from fastapi import APIRouter, HTTPException, Depends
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



@router.post("/reschedule")
def reschedule_session(event_info: EventInformation, clerk_id: str = Depends(get_authenticated_clerk_id), db: Session = Depends(get_db)):
    now = datetime.now(UTC)
    notification_type = "session_rescheduled"

    #Normalize the start and end Time 
    start, end = datetime.fromisoformat(event_info.start), datetime.fromisoformat(event_info.end)

    # Validate the session
    verify_event(start, end, now)
    event_credit = duration_to_session(event_info.duration)

    # Retrieve the user's information
    user = fetch_student_info(clerk_id, db)

    # Retrieve the user's access 
    access_record = fetch_student_access(clerk_id, db)
    student_access = determine_student_access(access_record, db)
    available_credit = student_access["credits_remaining"] - student_access["credits_reserved"]
    verify_student_access(student_access, event_credit, available_credit)
    
    
    with handle_db_errors(db, "Reschedule a session and add it to the Tutoring Bookings Schedule."):
        # Look for the booking record
        booking_record = db.query(TutoringBookings).filter(TutoringBookings.booking_id == event_info.id).first()
        prev_credits_used = booking_record.credits_used
        if not booking_record:
            raise HTTPException(status_code=409, detail="Session does not exists.")

        # Update 
        booking_record.start_time = start
        booking_record.end_time = end
        booking_record.session_duration = event_info.duration
        booking_record.credits_used = event_credit
        booking_record.status = "RESCHEDULED"
        booking_record.update_reason = event_info.update_reason
        booking_record.updated_at = now
        db.flush()

        # Update credits_reserved
        diff = event_credit - prev_credits_used
        if diff > 0: 
            access_record.credits_reserved += event_credit
        elif diff < 0: 
            access_record.credits_reserved -= event_credit
        db.flush()
    db.commit()
        

    full_name = f"{user.first_name} {user.last_name}"
    with handle_db_errors(db, "saving the notification record in the table"):
        # 2. Set up SMS to notify the event
        # TODO fix this when the brand has been reviewed and approved
        if user.preferred_communication == 'sms':
            results = send_sms_message(notification_type, full_name, event_info, user.phone_number)
            sms_record = build_notification_record(results["sid"], clerk_id, user.preferred_communication, notification_type, event_info, results["status"])
            db.add(Notifications(**sms_record))

        # 3. Send Email notification
        elif user.preferred_communication == 'email':
            results = send_email(
                notification_type, 
                "Session Rescheduled", 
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
        "message": "Session successfully rescheduled and is now pending confirmation.", 
        "booking_id": event_info.id, 
        "start_time": booking_record.start_time, 
        "status": "PENDING", 
        "credits_reserved": access_record.credits_reserved, 
        "available_credits": (access_record.credits_remaining - access_record.credits_reserved)
    }