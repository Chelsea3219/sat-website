import pprint
import logging 
from fastapi import APIRouter, Depends
from datetime import datetime, date 

from app.core.database import get_db
from app.core.auth import get_authenticated_clerk_id, require_auth, get_clerk
from app.core.config import settings 
from app.core.logging_config import setup_logging

from app.domains.analytics.services.question_stats import compute_daily_stats
from app.domains.students.services.fetch_student_info import fetch_student_information, fetch_student_access
from app.domains.students.schemas import IncomingStudentInformation
from app.domains.appointments.services.determine_student_access import determine_student_access

setup_logging() 
logger = logging.getLogger("students")
router = APIRouter(prefix="/api/students", tags=["students"])


# Fetch student's information
@router.get("/fetch-student-info")
async def student_information(
    clerk_id: str = Depends(get_authenticated_clerk_id), 
    db=Depends(get_db)
): # -> IncomingStudentInformation


    # Fetches student's information 
    student_info, question_stats, test_score, quiz_analytics, subtopics_mastery = fetch_student_information(clerk_id, db)

    access_record = fetch_student_access(clerk_id, db)
    student_information = {
        "student_info": student_info,
        "question_stats": question_stats,
        "test_scores": test_score,
        "quiz_analytics": quiz_analytics, 
        "subtopic_mastery": subtopics_mastery,
        "student_access": determine_student_access(access_record, db)
    }
    return student_information



@router.get("/fetch-daily-stats")
async def fetch_daily_stats(
    clerk_id: str = Depends(get_authenticated_clerk_id), 
    db=Depends(get_db)
):

    results = compute_daily_stats(clerk_id=clerk_id, db=db)
    return results


