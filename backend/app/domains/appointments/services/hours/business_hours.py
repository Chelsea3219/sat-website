

def business_hours_utc (day:int | str):
    match day:
        case 7: # Sunday
            return {"start_time": "14:00:00", "end_time": "01:00:00"}
        case 1 | 2 | 3 | 4 : # Monday to Thursday 
            return {"start_time": "18:00:00", "end_time": "03:00:00"}
        case 5: # Friday
            return {"start_time": "18:00:00", "end_time": "11:00:00"}
        case 6: # Sunday
            return None 
        case _:
            return None