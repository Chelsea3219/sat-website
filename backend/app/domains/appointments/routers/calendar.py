import logging
import pprint
from typing import Annotated
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import select, func 
from clerk_backend_api.security.types import RequestState

from app.core.auth import get_authenticated_clerk_id, is_admin, require_auth
from app.core.logging_config import setup_logging
from app.core.database import get_db

from app.domains.errors.error_handler import handle_db_errors
from app.domains.students.models import SilverUsers
from app.domains.appointments.models import TutoringBookings

setup_logging() 
logger = logging.getLogger("full-calendar")
router = APIRouter(prefix="/api/students/tutoring-sessions", tags=["appointments"])


@router.get("/calendar")
def display_calendar(
    state: Annotated[RequestState, Depends(require_auth)],
    clerk_id: str  = Depends(get_authenticated_clerk_id),
    db: Session = Depends(get_db)
):
    with handle_db_errors(db, "fetching tutoring sessions from the table"):
        if is_admin(state):
            statement = select(TutoringBookings, SilverUsers).outerjoin(SilverUsers, TutoringBookings.clerk_id == SilverUsers.clerk_id)
            results = db.execute(statement).all()
            
            return [
                {
                    "full_name" : f"{student.first_name} {student.last_name}" if student else None,
                    **{c.name: getattr(session, c.name) for c in session.__table__.columns}
                }
                for session, student in results
            ] 
        else: 
            appointments = db.query(TutoringBookings).filter(TutoringBookings.clerk_id == clerk_id).all()
            return [
                {
                    "full_name": None, 
                    **{c.name: getattr(session, c.name) for c in session.__table__.columns}
                } for session in appointments 
            ]