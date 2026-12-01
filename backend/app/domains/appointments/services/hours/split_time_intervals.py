from datetime import datetime, date, time, timedelta

def split_time_intervals(start_time: str, end_time: str) -> list[str]:
    # 1. Parse time-only strings ("18:00:00") into time objects
    start_t = time.fromisoformat(start_time)
    end_t = time.fromisoformat(end_time)
    
    # 2. Attach them to a base date so we can do math with timedelta
    base_date = date.today()
    start_dt = datetime.combine(base_date, start_t)
    end_dt = datetime.combine(base_date, end_t)
    
    # 3. If end_time is earlier than start_time (e.g., 18:00 to 01:00), roll end_dt to the next day
    if end_dt <= start_dt:
        end_dt += timedelta(days=1)
        
    time_slots = []
    current_dt = start_dt
    
    while current_dt < end_dt:
        time_slots.append(current_dt.strftime("%H:%M"))
        current_dt += timedelta(minutes=15)
        
    return time_slots
