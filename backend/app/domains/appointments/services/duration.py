from datetime import datetime



def calculate_duration_min(start:datetime, end: datetime):
    return (end - start).total_seconds() /60


def duration_to_session(duration:float | int):
    if duration < 65:
        return 1 
    elif duration < 125:
        return 2



def format_time(value: datetime) -> str:
    """Format a timezone-aware datetime for email display."""
    hour = value.strftime("%I").lstrip("0") or "12"
    return f"{hour}:{value.strftime('%M %p')}"


def format_duration(start: datetime, end: datetime) -> str:
    """Format session duration into a readable string."""
    total_minutes = int((end - start).total_seconds() // 60)
    hours, minutes = divmod(total_minutes, 60)

    if hours and minutes:
        return f"{hours} hour{'s' if hours != 1 else ''} {minutes} minutes"
    if hours:
        return f"{hours} hour{'s' if hours != 1 else ''}"
    return f"{minutes} minutes"