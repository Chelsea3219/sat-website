from app.domains.appointments.schemas import EventInformation, NotificationType
from datetime import timezone



def sms_message_content(notification_type: NotificationType, full_name: str, event_info:EventInformation):

    # Declare the variables
    start_time = event_info.start.astimezone()
    end_time = event_info.end.astimezone()
    date = f"{start_time.strftime('%b')} {start_time.day}"
    time = f"{start_time.strftime("%I:%M")}-{end_time.strftime("%I:%M %p %Z")}"
    vist_link = f"View your sessions: https://www.prepforwardlearning.com/dashboard/practice"


    type_to_notification = {
        "session_scheduled": f"Hi {full_name}! PrepForward received your tutoring request for {date}, {time}. Your session is pending tutor confirmation. We'll notify you once confirmed.",
        "session_rescheduled": f"Hi {full_name}! PrepForward received your rescheduling request for {date}, {time}. Your session is pending tutor confirmation. We'll notify you once confirmed.", 
        "session_cancelled": f"Hi {full_name}, your tutoring session scheduled for {date}, {time}, has been cancelled. Your applicable credits have been updated.", 
        "session_confirmed": f"Great news, {full_name}! Your tutoring session is confirmed for {date}, {time}. {vist_link}", 
        "24_hr_reminder": f"Reminder from PrepForward! Your tutoring session is tomorrow, {date}, at {time}. We look forward to seeing you!",
        "15_min_reminder": f"Reminder from PrepForward! Your tutoring session is in 15 minutes. Please join the session.",
    }

    return type_to_notification[notification_type]