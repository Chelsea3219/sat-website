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

from app.domains.appointments.models import TutoringBookings, Notifications
from app.domains.appointments.schemas import CancelSession

from app.domains.students.services.fetch_student_info import fetch_student_access, fetch_student_info
from app.domains.appointments.services.notifications.sms_service import send_sms_message
from app.domains.appointments.services.notifications.email_service import send_email


setup_logging() 
logger = logging.getLogger("full-calendar")
router = APIRouter(prefix="/api/students/tutoring-sessions", tags=["appointments"])



@router.post("/cancel")
def cancel_session(cancel_session: CancelSession , clerk_id: str = Depends(get_authenticated_clerk_id) , db: Session = Depends(get_db)): 
    now = datetime.now(UTC)
    notification_type = "session_cancelled"
    booking_id = cancel_session.booking_id

    # Retrieve the user's information, access record, and session details
    user = fetch_student_info(clerk_id, db)
    full_name = f"{user.first_name} {user.last_name}"
    access_record = fetch_student_access(clerk_id, db)


    # Updates the session's status and the student's access record (credits reserved)
    with handle_db_errors(db, "changing the session's status to 'CANCELLED' and updating the student's access record "):
        # Error handling 
        booking_record = db.query(TutoringBookings).filter(TutoringBookings.booking_id == booking_id).first()
        if not booking_record: 
            raise HTTPException(status_code=400, detail="Booking info is not found.")
        if booking_record.clerk_id != user.clerk_id:
            raise HTTPException(status_code=400, detail="Client is requesting to delete another student's session.")
        if booking_record.status == "CANCELLED":
            raise HTTPException(status_code=400, detail="Session is already cancelled.")
        
        # Update the session status and the access_record credits_reserved
        booking_record.status = 'CANCELLED'
        booking_record.update_reason = cancel_session.update_reason
        booking_record.updated_at = now
        event_credit = booking_record.credits_used
        access_record.credits_reserved -= event_credit
    db.commit()


    # Normalize the booking record 
    event_info = {
        "id": booking_id, 
        "start": booking_record.start_time, 
        "end": booking_record.end_time, 
        "duration": booking_record.session_duration, 
        "duration": booking_record.session_duration, 
        "update_reason": cancel_session.update_reason
    }


    # Sends a notification about the session's status
    with handle_db_errors(db, "saving the notification record in the table"):
        # 2. Set up SMS to notify the event
        # TODO fix this when the brand has been reviewed and approved
        if user.preferred_communication == 'sms':
            results = send_sms_message(notification_type, full_name, event_info, user.phone_number)
            sms_record = build_notification_record(
                results["sid"], 
                booking_id, 
                clerk_id, 
                notification_type, 
                user.preferred_communication, None, ""
            )
            db.add(Notifications(**sms_record))

        # 3. Send Email notification
        elif user.preferred_communication == 'email':
            results = send_email(
                notification_type, 
                "Session Cancelled", 
                full_name, 
                "CANCELLED", 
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
        "message": "Session successfully cancelled.", 
        "booking_id": booking_id,  
        "start_time": booking_record.start_time, 
        "status": booking_record.status, 
        "credits_reserved": (access_record.credits_reserved), 
        "available_credits": (access_record.credits_remaining)
    }