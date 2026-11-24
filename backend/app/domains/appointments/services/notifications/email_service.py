import os 
import resend
from fastapi import HTTPException
from pathlib import Path
from jinja2 import Environment, FileSystemLoader, select_autoescape
from zoneinfo import ZoneInfo

from app.core.config import settings 

from app.domains.appointments.schemas import NotificationType, EventInformation, TutoringSession
from app.domains.appointments.services.notifications.templates.email_messages import email_message
from app.domains.appointments.services.duration import format_duration, format_time


resend.api_key = settings.RESEND_API_KEY
FRONTEND_URL = settings.FRONTEND_URL

template_dir = Path(__file__).parent / "templates"

env = Environment(
    loader=FileSystemLoader(str(template_dir)), 
    autoescape=select_autoescape(
        enabled_extensions=("html", "xml")
    )
)

def render_email(template_name: str, context: dict ) -> str:
    template = env.get_template(template_name)
    return template.render(**context)


STATUS_COLORS = {
    "CONFIRMED": "#15803D",
    "PENDING": "#D97706",
    "RESCHEDULED": "#D97706", 
    "CANCELLED": "#DC2626",
    "COMPLETED": "#6256E3"
}



def send_email(
    notification_type: NotificationType, 
    title: str, 
    full_name: str, 
    session_status: str,
    event_info: TutoringSession,
    timezone, 
    to_email: str
):
    # Determine the variables
    message = email_message(notification_type)
    status_color = STATUS_COLORS.get( session_status.strip().upper(),"#555555" )

    start = event_info.start_time
    end = event_info.end_time

    if start.tzinfo is None or end.tzinfo is None:
        raise ValueError("Appointment datetimes must be timezone-aware.")
    if end <= start:
        raise ValueError("Appointment end time must be after start time.")

    student_timezone = ZoneInfo(timezone)
    student_start = start.astimezone(student_timezone)
    student_end = end.astimezone(student_timezone)

    session_date = start.strftime("%B %d, %Y")
    session_time = ( f"{format_time(student_start)} – {format_time(student_end)}")

    context = {
        "title": title, 
        "student_name": full_name, 
        "message": message,
        "status": session_status, 
        "status_color": status_color, 
        "session_date": session_date, 
        "session_time": session_time, 
        "duration": event_info.session_duration, 
        "timezone": timezone, 
        "dashboard_url": f"{settings.FRONTEND_URL}/dashboard/practice",
        "support_email": settings.SUPPORT_EMAIL,
        "old_session_date": None,
        "old_session_time": None,
        "meeting_link": None,
    }
    
    email_content = render_email( "email_template.html", context )
    try:
        params: resend.Emails.SendParams = {
            "from": settings.RESEND_FROM_EMAIL, #TODO change domain when no longer in testing
            "to" : [to_email],
            "reply_to" : settings.SUPPORT_EMAIL,
            "subject" : title,
            "html": email_content
        }
        
        sent = resend.Emails.send(params)
        email_id = sent["id"]
        status = "SUCCESS"
        return {"email_id": email_id, "status": status, "detail": "Email was successfully sent"} 
    except Exception as e:
        status = "FAILURE"
        raise HTTPException(status_code=500, detail=str(e))

