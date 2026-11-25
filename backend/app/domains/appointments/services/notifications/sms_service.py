import os 
from fastapi import FastAPI, HTTPException

from twilio.rest import Client 
from twilio.base.exceptions import TwilioRestException

from app.core.config import settings 

from app.domains.appointments.schemas import NotificationType, EventInformation
from app.domains.appointments.services.notifications.templates.sms_messages import sms_message_content


twilio_client = Client(settings.TWILIO_ACCOUNT_SID, settings.TWILIO_AUTH_TOKEN)


def send_sms_message(
    notification_type: NotificationType,
    full_name: str, 
    event_info: EventInformation,
    to_number: str
):
    message_content = sms_message_content(notification_type, full_name, event_info)
    try:
        message = twilio_client.messages.create(
            body = message_content,
            messaging_service_sid=settings.TWILIO_MESSAGING_SERVICE_SID, #TODO changed to this when you are approved with an A@P campaign from_ = settings.TWILIO_PHONE_NUMBER, 
            to = to_number
        )
        return {"status": "sent", "sid":message.sid, "status": message.status}
    except TwilioRestException as e:
        raise HTTPException(status_code=400, detail=str(e))

