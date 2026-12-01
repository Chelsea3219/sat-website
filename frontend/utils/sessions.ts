import { TutoringSessions } from "@/types/appointments";

export const validateSession = (
    start: string,
    end: string,
    duration: number,
    sessions: TutoringSessions[],
    excludeBookingId?: string | null  // Optional: pass sessionInfo.id when rescheduling so it doesn't conflict with itself
): string | null => {
    const newStartMs = new Date(start).getTime();
    const newEndMs = new Date(end).getTime();

    if (Number.isNaN(newStartMs) || Number.isNaN(newEndMs) || newEndMs <= newStartMs) {
        return "Invalid session start or end time.";
    }

    if (newStartMs < Date.now()) {
        return "Cannot schedule a session in the past.";
    }

    for (const s of sessions) {
        // Ignore cancelled/inactive sessions

        // Ignore the session currently being rescheduled
        if (excludeBookingId) {
            const originalSession = sessions.find(
                (s) => String(s.booking_id) === String(excludeBookingId)
            );
            if (originalSession && new Date(originalSession.start_time).getTime() < Date.now()) {
                return "Cannot reschedule a session that has already started or passed.";
            }
        }
        
        const existingStartMs = new Date(s.start_time).getTime();
        const existingEndMs = new Date(s.end_time).getTime();

        // 1. Exact duplicate check (comparing numeric timestamps)
        if (
            existingStartMs === newStartMs &&
            existingEndMs === newEndMs &&
            s.session_duration === duration
        ) {
            return "A session at this exact date and time already exists.";
        }

        // 2. General overlap check: [newStart, newEnd) overlaps [existingStart, existingEnd)
        if (newStartMs < existingEndMs && newEndMs > existingStartMs) {
            return "This time conflicts with an existing tutoring session.";
        }
    }

    return null;
};
