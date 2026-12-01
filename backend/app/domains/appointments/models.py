from datetime import datetime, timezone
from app.core.database import Base
from sqlalchemy import Column, DateTime, Integer, String



class TutoringBookings(Base):
    __tablename__ = "tutoring_bookings"
    __table_args__ = {"schema":"silver"}

    id = Column(Integer, primary_key=True)
    booking_id = Column(String, nullable=False)
    clerk_id = Column(String, nullable=False)
    session_duration = Column(Integer, nullable=False)
    credits_used = Column(Integer, nullable=False)
    status = Column(Integer, nullable=False)
    start_time = Column(DateTime(timezone=True))
    end_time = Column(DateTime(timezone=True))

    meeting_id = Column(String, nullable=True)
    meeting_provider = Column(String, nullable=True)
    meeting_link = Column(String, nullable=True)
    meeting_status = Column(String, nullable=False)

    created_at = Column( DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    update_reason = Column(String)
    updated_at = Column(DateTime(timezone=True))


class Notifications(Base):
    __tablename__ = "notifications"
    __table_args__ = {"schema":"silver"}

    notification_id = Column(String,primary_key=True)
    booking_id = Column(String, nullable=False)
    clerk_id = Column(String, nullable=False)
    notification_type = Column(String, nullable=False)
    delivery_method = Column(String, nullable=False) # Email, SMS 
    scheduled_at = Column(DateTime(timezone=True))
    status =  Column(String, nullable=False) #PENDING/SENT/FAILED
    
