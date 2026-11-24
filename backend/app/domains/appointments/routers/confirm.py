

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
from app.domains.appointments.schemas import ConfirmSession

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



@router.patch("/confirm/{booking_id}")
def confirm_session(booking_id: str, clerk_id: str = Depends(get_authenticated_clerk_id), db: Session = Depends(get_db)): 
    now = datetime.now(UTC)
    notification_type = "session_confirmed"

    # Retrieve the user's information
    user = fetch_student_info(clerk_id, db)

    # Retrieve the user's access 
    access_record = fetch_student_access(clerk_id, db)
    
    with handle_db_errors(db, "Reschedule a session and add it to the Tutoring Bookings Schedule."):
        # Look for the booking record
        booking_record = db.query(TutoringBookings).filter(TutoringBookings.booking_id == booking_id).first()
        if not booking_record:
            raise HTTPException(status_code=409, detail="Session does not exists.")

        # Update
        booking_record.status = "CONFIRMED"
        booking_record.updated_at = now
        db.flush()
    db.commit()
        

    full_name = f"{user.first_name} {user.last_name}"
    with handle_db_errors(db, "saving the notification record in the table"):
        # 2. Set up SMS to notify the event
        # TODO fix this when the brand has been reviewed and approved
        if user.preferred_communication == 'sms':
            results = send_sms_message(notification_type, full_name, booking_record, user.phone_number)
            #sms_record = build_notification_record(results["sid"], clerk_id, user.preferred_communication, notification_type, booking_record, results["status"])
            #db.add(Notifications(**sms_record))

        # 3. Send Email notification
        elif user.preferred_communication == 'email':
            results = send_email(
                notification_type, 
                "Session Confirmed", 
                full_name, 
                "CONFIRMED",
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
        "message": "Session successfully confirmed.", 
        "booking_id": booking_id, 
        "start_time": booking_record.start_time, 
        "status": booking_record.status, 
        "credits_reserved": access_record.credits_reserved, 
        "available_credits": (access_record.credits_remaining - access_record.credits_reserved)
    }