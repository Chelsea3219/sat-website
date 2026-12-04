import { SessionInfo, TimeSlotOption } from "@/domains/dashboard/practice/appointment-types";
import { addMinutes, parse, isValid, parseISO, add } from "date-fns";
import { fromZonedTime, formatInTimeZone} from "date-fns-tz";



export function getFourConsecutiveDays(selectedDate: string | Date) {
    const baseDate = new Date(selectedDate);
    return Array.from({ length: 4 }, (_, index) => {
        const nextDate = new Date(baseDate);
        nextDate.setDate(baseDate.getDate() + index);
        return nextDate.toLocaleDateString('en-CA');
    });
}



export const formatSessionInfoUTC = (sessionInfo: SessionInfo, timezone: string) => {
    const { date, start, duration } = sessionInfo;

    // Validate required values
    if (!sessionInfo || !date || !start || !timezone || !duration) return
    
    // Normalize "14:30" or "14:30:00" to "14:30"
    const normalizedStart = start.trim().slice(0, 5);

    // Combine date and start time
    const localStart = parse(
        `${date} ${normalizedStart}`,
        "yyyy-MM-dd HH:mm",
        new Date()
    );

    if (!isValid(localStart)) throw new Error(`Invalid appointment date or time: ${date} ${start}`);

    // Calculate local end time
    const localEnd = addMinutes(localStart, duration);

    // Convert both to UTC
    const startUTC = fromZonedTime(localStart, timezone);
    const endUTC = fromZonedTime(localEnd, timezone);

    return {
        id: sessionInfo.id, 
        start: startUTC.toISOString(),
        end: endUTC.toISOString(),
        duration,
        meeting_link: sessionInfo.meeting_link, 
        calendar_link: sessionInfo.calendar_link
    };
};


export const getLocalAvailableSlots = (
    availableSlots: Record<string, string[]>,
    timezone: string
): Record<string, TimeSlotOption[]> => {
    const grouped: Record<string, TimeSlotOption[]> = {};

    for (const [utcDate, utcTimes] of Object.entries(availableSlots ?? {})) {
        if (!Array.isArray(utcTimes)) continue;

        for (const utcTime of utcTimes) {
            const normalizedTime = utcTime.trim().slice(0, 5);
            const parsedDate = new Date(`${utcDate.trim()}T${normalizedTime}:00Z`);
            if (Number.isNaN(parsedDate.getTime())) continue;

            const localDate = formatInTimeZone(parsedDate, timezone, "yyyy-MM-dd");
            const value = formatInTimeZone(parsedDate, timezone, "HH:mm:ss");
            const label = formatInTimeZone(parsedDate, timezone, "h:mm a");

            if (!grouped[localDate]) grouped[localDate] = [];
            grouped[localDate].push({ value, label });
        }
    }

    // Sort by 24-hour `value` so AM/PM times stay in true chronological order
    for (const dateKey of Object.keys(grouped)) {
        grouped[dateKey].sort((a, b) => a.value.localeCompare(b.value));
    }

    return grouped;
};



export function parseTimestamp(raw: string): Date {
    // 1. Replace space with 'T'
    // 2. Append ':00' if the offset only has two digits (e.g. +00 -> +00:00)
    const isoString = raw
        .trim()
        .replace(" ", "T")
        .replace(/([+-]\d{2})$/, "$1:00");

    return new Date(isoString);
}