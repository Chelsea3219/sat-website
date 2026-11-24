from app.domains.appointments.schemas import EventInformation, NotificationType
from datetime import timezone



def email_message(notification_type: NotificationType,):

    type_to_message = {
        "session_scheduled" : """
            We've received your tutoring session request. Your appointment is currently pending confirmation. We'll send you 
            another email once your tutor confirms the session.\n 
            Need to make a change? You can manage your appointment through your PrepForward practice dashboard.\n
            We're looking forward to helping you reach your goals!
        """, 

        "session_rescheduled": """
            Your tutoring session has been successfully rescheduled.\n\n
            Please refer to the updated appointment details below.\n\n
            You can view your booking sessions through your practice dashboard. 
        """, 

        "session_cancelled": """
            We've received your cancel session request.\n\n
            If applicable, your session credits will be adjusted according to our cancellation policy.\n\n
            You can schedule another tutoring session through your practice dashboard.\n\n
            We hope to see you again soon!
        """, 
        
        "session_confirmed": """
            Great news! Your tutoring session has been confirmed. \n\n
            Please make sure you're ready to join at your scheduled time.\n\n
            If you need to reschedule or cancel, you can manage your session through the practice dashboard. \n\n
            We look forward to seeing you!
        """, 

        "24_hr_reminder": """
            Just a friendly reminder that your PrepForward tutoring session is coming up tomorrow!\n\n
            Need to make a change? Visit your practice dashboard.\n\n
            We're excited to continue working toward your academic goals!
        """, 

        "15_min_reminder": """
            Your PrepForward tutoring session starts in just 15 minutes!\n\n
            See you soon!
        """
    }

    return type_to_message[notification_type]

