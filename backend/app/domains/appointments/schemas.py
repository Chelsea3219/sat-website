from pydantic import BaseModel
from datetime import datetime
from typing import Literal, Optional


class EventInformation(BaseModel):
    id: Optional[str] = None
    start: str
    end: str
    duration: int
    update_reason: Optional[str] = None 


class NotificationType : Literal["session_scheduled", "session_rescheduled", "session_cancelled", "session_confirmed", "24_hr_reminder", "15_min_reminder"]


class IncomingUserAccess(BaseModel):
    record_id: str
    clerk_id: str
    current_plan: str
    status: str #ACTIVE / INACTIVE
    current_plan_end: datetime
    credits_remaining: int 
    credits_reserved:int 

class CancelSession(BaseModel):
    booking_id: str
    update_reason:str 

class ConfirmSession(BaseModel):
    booking_id: str 

class TutoringSession(BaseModel):
    id: int
    booking_id: str 
    clerk_id: str
    session_duration: int 
    credits_used: int 
    status: str
    start_time: datetime
    end_time: datetime
    created_at: datetime
    updated_at: datetime
    updated_reason: str


