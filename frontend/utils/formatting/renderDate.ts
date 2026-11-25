import { SessionInfo} from "@/types/appointments";
import { addMinutes, parse, isValid, parseISO, add } from "date-fns";
import { fromZonedTime } from "date-fns-tz";

export function getFourConsecutiveDays(selectedDate: string | Date) {
    const baseDate = new Date(selectedDate);
    return Array.from({ length: 4 }, (_, index) => {
        const nextDate = new Date(baseDate);
        nextDate.setDate(baseDate.getDate() + index);
        return nextDate.toLocaleDateString('en-CA');
    });
}



export function splitIntoIntervals( startTime: string, endTime: string, intervalMinutes: number = 15, includeEndTime: boolean = false ): string[] {

    const toMinutes = (timeStr: string): number => {
        const [hours, minutes] = timeStr.split(":").map(Number);
        return hours * 60 + minutes;
    };

    const toTimeString = (totalMinutes: number): string => {
        const hours24 = Math.floor(totalMinutes / 60);
        const period = hours24 >= 12 && hours24 < 24 ? "PM" : "AM";
        const hours12 = hours24 % 12 || 12;
        const minutes = String(totalMinutes % 60).padStart(2, "0");
        return `${hours12}:${minutes} ${period}`;
    };

    const start = toMinutes(startTime);
    const end = toMinutes(endTime);
    const intervals: string[] = [];

    for (
        let current = start;
        includeEndTime ? current <= end : current < end;
        current += intervalMinutes
    ) {
        intervals.push(toTimeString(current));
    }

    return intervals;
}



export const formatSessionInfoUTC = (sessionInfo: SessionInfo, timezone: string) => {
    const { date, start, duration } = sessionInfo;

    // Validate required values
    if (!sessionInfo || !date || !start || !timezone || !duration) return 

    // Combine date and start time
    const localStart = parse(
        `${date} ${start}`,
        "yyyy-MM-dd h:mm a",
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
    };
};


export const determineEndString = (start: string, duration: number) => {
    console.log("start", start)

    const endTime = add(parseISO(start), {minutes: duration})
    const endIso = endTime.toISOString()
    console.log("end", endTime)

    const minToHours: Record<number, number> = {
        60: 1,
        120: 2
    }
    const hrs = minToHours[duration]


    return endIso

}