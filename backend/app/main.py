import sys
import os
from rich.traceback import install

from app.domains.appointments.routers import schedule
install(show_locals=True)

sys.path.insert(0, os.path.dirname(__file__))

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from starlette.exceptions import HTTPException as StarletteHTTPException
from fastapi.exceptions import RequestValidationError

# APIs
from app.domains.errors.handler import http_error_handler, validation_error_handler
from app.domains.admin.routers import marketing
from app.domains.students.routers import register, student_info, clerk_webhook
from app.domains.questions.routers import fetch_questions
from app.domains.analytics.routers import router as analytics_router, past_analytics
from app.domains.document_processing.routers import extract_questions, fetch_questions_parameters, upload, add_questions, update_questions, delete_questions
from app.domains.achievements import router as achievement
from app.domains.payments.routers import stripe_webhook, checkout
from app.domains.answer_explanations.router import fetch_answer_explanations, update_answer_explanation
from app.domains.appointments.routers import calendar, schedule, cancel, reschedule, confirm


# Configuration
from app.core.config import settings
from app.core.logging_config import setup_logging


# DEFINE THE API -------------------------------------------------------------------------------------------------------
setup_logging()

# Hide the interactive API docs on the deployed server (set ENV=production on Render)
IS_PRODUCTION = os.getenv("ENV", "").lower() == "production"

app = FastAPI(
    title = "PrepForward",
    description="Master the SAT through adaptive learning",
    version="0.0.0",
    docs_url=None if IS_PRODUCTION else "/docs",
    redoc_url=None if IS_PRODUCTION else "/redoc",
    openapi_url=None if IS_PRODUCTION else "/openapi.json",
)


# HEALTH CHECK ---------------------------------------------------------------------------------------------------------
# Used by Render's health check and the weekly keep-alive workflow. Runs a tiny query so the
# Supabase project registers activity and doesn't auto-pause on the free tier.
@app.get("/health", include_in_schema=False)
def health():
    from sqlalchemy import text
    from app.core.database import engine
    with engine.connect() as conn:
        conn.execute(text("SELECT 1"))
    return {"status": "ok"}


# ERROR HANDLING -------------------------------------------------------------------------------------------------------
app.add_exception_handler(StarletteHTTPException, http_error_handler)   # also covers FastAPI's HTTPException
app.add_exception_handler(RequestValidationError, validation_error_handler)

# API ROUTES -----------------------------------------------------------------------------------------------------------
app.include_router(marketing.router)
app.include_router(register.router)
app.include_router(student_info.router)
app.include_router(clerk_webhook.router)
app.include_router(fetch_questions.router)
app.include_router(delete_questions.router)

app.include_router(analytics_router.router)
app.include_router(past_analytics.router)

app.include_router(extract_questions.router)
app.include_router(upload.router)
app.include_router(fetch_questions_parameters.router)
app.include_router(add_questions.router)
app.include_router(update_questions.router)
app.include_router(achievement.router)

app.include_router(stripe_webhook.router)
app.include_router(checkout.router)

app.include_router(fetch_answer_explanations.router)
app.include_router(update_answer_explanation.router)

app.include_router(calendar.router)
app.include_router(schedule.router)
app.include_router(cancel.router)
app.include_router(reschedule.router)
app.include_router(confirm.router)



@app.get("/debug/routes", include_in_schema=False)
def debug_routes():
    return [
        {
            "path": route.path,
            "methods": sorted(route.methods or []),
        }
        for route in app.routes
    ]

# MIDDLEWARE -----------------------------------------------------------------------------------------------------------
# Add middleware to enable certain origin / certain URLS to interact with our backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True, # allows someone to send credentials to backend
    allow_methods=["*"], # enables them to use any API method
    allow_headers=["*"], # enables them to send additional information with the request
)