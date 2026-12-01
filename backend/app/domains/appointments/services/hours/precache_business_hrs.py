from datetime import datetime

from app.domains.appointments.services.hours.business_hours import business_hours_utc
from app.domains.appointments.services.hours.split_time_intervals import split_time_intervals


def precache_business_hrs():
    # Precache UTC business slots by weekday, splitting overnight hours
    slots_by_weekday = {}
    overnight_slots_by_weekday = {}

    for day_num in range(1, 8):
        hrs = business_hours_utc(day_num)

        if not hrs:
            slots_by_weekday[day_num] = []
            overnight_slots_by_weekday[day_num] = []
            continue

        start_time = hrs["start_time"]
        end_time = hrs["end_time"]

        start_dt = datetime.strptime(start_time, "%H:%M:%S")
        end_dt = datetime.strptime(end_time, "%H:%M:%S")

        if end_dt <= start_dt:
            # Business hours cross midnight
            slots_by_weekday[day_num] = split_time_intervals(
                start_time,
                "23:59:59"
            )

            overnight_slots_by_weekday[day_num] = split_time_intervals(
                "00:00:00",
                end_time
            )
        else:
            # Business hours do not cross midnight
            slots_by_weekday[day_num] = split_time_intervals(
                start_time,
                end_time
            )

            overnight_slots_by_weekday[day_num] = []

    return overnight_slots_by_weekday