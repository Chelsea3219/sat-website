import { TutoringSessions, SessionInfo } from "@/domains/dashboard/practice/appointment-types";


export const formatSessionForEditor = ( session: TutoringSessions, timezone: string ): SessionInfo => {
    const start = new Date(session.start_time);
    const end = new Date(session.end_time);

    const dateParts = new Intl.DateTimeFormat("en-US", {
        timeZone: timezone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).formatToParts(start);

    const getPart = (type: string) =>
        dateParts.find(part => part.type === type)?.value ?? "";

    const date = `${getPart("year")}-${getPart("month")}-${getPart("day")}`;

    const startTime = new Intl.DateTimeFormat("en-US", {
        timeZone: timezone,
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
    }).format(start);

    const endTime = new Intl.DateTimeFormat("en-US", {
        timeZone: timezone,
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
    }).format(end);

    const duration = Math.round(
        (end.getTime() - start.getTime()) / 60000
    );

    return {
        id: String(session.booking_id),
        fullName: String(session.full_name), 
        date,
        start: startTime,
        end: endTime, 
        duration, 
        status: session.status, 
        meeting_link: session.meeting_link, 
        calendar_link: session.calendar_link 
    };
};