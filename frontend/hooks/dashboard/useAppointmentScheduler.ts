import { useState, useEffect } from "react";
import { fetchSessions, scheduleSession, cancelSession, rescheduleSession, confirmSession} from "@/services/api.session-scheduler";
import { TutoringSessions, SessionInfo, SelectedDatesInfo, APIResponse} from "@/types/appointments";
import type { DateSelectInfo, EventClickInfo} from "@fullcalendar/react";
import { getFourConsecutiveDays, splitIntoIntervals, formatSessionInfoUTC} from "@/utils/formatting/renderDate";
import { dayBusinessHours } from "@/utils/business";
import { useAuthedFetch } from "@/lib/fetchWithFreshToken";
import {formatSessionForEditor} from "@/utils/formatting/formatTutoringSession"
import { validateSession } from "@/utils/sessions";
// TODO eventDrop (moves an appointment to another time) and eventResize (Student changes the duration of an appointment)



export default function useAppointmentScheduler(onRefresh?: () => Promise<void>) {
    const authedFetch = useAuthedFetch()

    // INITIALIZES THE PARAMETERS
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const todayString = new Intl.DateTimeFormat("en-CA", {
        timeZone: timezone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(new Date())

    const [sessions, setSessions] = useState<TutoringSessions[] | []>([])
    const [apiResponse, setAPIResponse] = useState<APIResponse | null>(null)
    const [selectedEvent, setSelectedEvent] = useState<TutoringSessions | null>(null)
    const [pendingEvent, setPendingEvent] = useState<DateSelectInfo | null>(null)
    const [sessionInfo, setSessionInfo] = useState<SessionInfo | null>(null)

    const selectedDate = sessionInfo?.date || null
    const selectedDateObject = selectedDate ? new Date(`${selectedDate}T12:00:00`) : null // T12:00:00 avoids potential date shifts caused by parsing a date-only string as UTC
    const selectedDay = selectedDateObject?.getDay()

    const selectedDatesArray = selectedDate ? getFourConsecutiveDays(selectedDate) : null  //[{ "value": "2026-11-18", "day": "Wed", "monthDate": "Nov 18", {"startTime": "13:00:00", "endTime": "22:00:00"}}, {}]
    const selectedDatesInfo: SelectedDatesInfo[] = selectedDatesArray?.map(dateStr => {
        const localDate = new Date(`${dateStr}T12:00:00`);
        return {
            value: dateStr,
            day: localDate.toLocaleDateString("en-US", { weekday: "short", timeZone: "America/New_York", }),
            monthDate: localDate.toLocaleDateString("en-US", { month: "short", day: "numeric" }), 
        };
    }) ?? []

    const selectedBusinessHours = selectedDay !== undefined ? dayBusinessHours(selectedDay) : null
    const timeSlots = selectedBusinessHours ? splitIntoIntervals(selectedBusinessHours?.startTime, selectedBusinessHours?.endTime, 15) : []

    const [isLoading, setIsLoading] = useState(true)
    const [isScheduling, setIsScheduling] = useState(false)
    const [isCancelling, setIsCancelling] = useState(false)
    const [calendarError, setCalendarError] = useState("")

    const fieldChange = <K extends keyof SessionInfo>( field: K, value: SessionInfo[K] ) => {
        setSessionInfo( prev => prev ? {...prev, [field]: value} : prev)
    }

    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const [menuMode, setMenuMode] = useState<'create' | 'edit' | 'view' | 'cancel'>('create')


    // REFETCHES SESSIONS
    const refreshSessions = async () => {
        try {
            const response = await fetchSessions();
            setSessions(response);
            return true;
        } catch (error) {
            console.error("Failed to fetch tutoring sessions:", error);
            setCalendarError("Failed to refresh the calendar.");
            return false;
        }
    };


    // FETCHES SESSIONS BASED ON ADMIN ROLE OR CLERK_ID
    useEffect(() => {
        let active = true;
        const loadSessions = async () => {
            try {
                const response = await fetchSessions();
                if (active) setSessions(response);
            } catch (error) {
                console.error("Failed to fetch tutoring sessions:", error);
                if (active) setCalendarError("Failed to fetch tutoring sessions.");
            } finally {
                if (active) setIsLoading(false);
            }
        };
        loadSessions();

        return () => {
            active = false;
        };
    }, []);


    // SELECT SESSIONS AND DATES
    const handleDateSelect = async (info:DateSelectInfo ) => {
        setMenuMode('create'); setAPIResponse(null); setCalendarError("")
        setPendingEvent(info)
        setIsMenuOpen(true)
        setSessionInfo({id:crypto.randomUUID(), date: info.startStr.slice(0,10), start: "", duration:60})
    }


    // ADD EVENT BUTTON
    const handleAddEvent  = () => {
        setMenuMode('create'); setAPIResponse(null); setPendingEvent(null); setCalendarError("")
        setSessionInfo({id: crypto.randomUUID(), date: todayString, start: "", duration: 60})
        setIsMenuOpen(true)
    }


    // SCHEDULE THE SESSION
    const handleSchedule = async () => {
        setMenuMode('create'); setAPIResponse(null)

        if (!sessionInfo || !sessionInfo.date || !sessionInfo?.start) {
            setCalendarError("Please select a date and start time.")
            return 
        }

        try {
            setIsScheduling(true) ; setCalendarError("")

            const formattedSessionInfo = formatSessionInfoUTC(sessionInfo, timezone)
            if (!formattedSessionInfo) {setCalendarError("Failed to format the session's date and time."); return }
            const results = validateSession(formattedSessionInfo.start, formattedSessionInfo.end, formattedSessionInfo.duration, sessions)
            if (results) {
                setCalendarError(results)
                return
            }
            const response = await scheduleSession(formattedSessionInfo, authedFetch)
            setAPIResponse(response)
            //console.log("response", response)

            await refreshSessions() ; setPendingEvent(null)
        } catch (error) {
            console.error("Failed to schedule the session", error)
            setCalendarError(error instanceof Error ? error.message : "Failed to schedule session.")
        } finally {
            setIsScheduling(false)
        }
    }


    // EVENT CLICK - clicks an existing tutoring session to view its details
    const handleEventClick = (info: EventClickInfo) => {
        const selectedSession = sessions.find(session => String(session.booking_id) === info.event.id)
        if (!selectedSession) {setCalendarError("Could not find the selected session"); return}

        setCalendarError("") ; setPendingEvent(null) ; setAPIResponse(null)
        setSessionInfo(formatSessionForEditor(selectedSession, timezone))

        setIsMenuOpen(true) ; setMenuMode('view')
    }


    // CLICK TO UPDATE THE SESSION
    const clickReschedule = () => setMenuMode('edit')


    // UPDATE THE SESSION 
    const handleUpdateSession = async () => {
        if (!sessionInfo?.updateReason) return setCalendarError("Please enter a reason for rescheduling or cancelling the session.")

        if (!sessionInfo || !sessionInfo.date || !sessionInfo?.start) {
            setCalendarError("Please select a date and start time.")
            return 
        }

        if (sessionInfo.status === "CANCELLED") setCalendarError("Unable to rescheduled a cancelled session.")

        const formattedSessionInfo = formatSessionInfoUTC(sessionInfo, timezone)
        console.log("formattedSessionInfo", formattedSessionInfo)
        if (!formattedSessionInfo) {setCalendarError("Failed to format the session's date and time."); return }

        const formattedSession = {...formattedSessionInfo, update_reason: sessionInfo.updateReason}
        try {
            setIsScheduling(true) ; setCalendarError("")
            const response = await rescheduleSession(formattedSession, authedFetch)
            setAPIResponse(response)

            await refreshSessions() ; setPendingEvent(null)
        } catch (error) {
            console.error("Failed to reschedule update/cancel session", error)
            setCalendarError(error instanceof Error ? error.message : "Failed to reschedule session.")
        } finally {
            setIsScheduling(false)
        }
        
    }


    // CLICK TO CANCEL THE SESSION
    const clickCancel = () => setMenuMode('cancel')


    // CANCEL THE SESSION 
    const handleCancel = async () => {
        if (!sessionInfo?.id || !sessionInfo || sessionInfo.status === "CANCELLED") return 
        if (!sessionInfo?.updateReason) {setCalendarError("Please provide the reason for cancelling the session."); return }

        try {
            setIsCancelling(true)
            const response = await cancelSession(sessionInfo?.id, sessionInfo?.updateReason, authedFetch)
            await refreshSessions()
            setAPIResponse(response)
        } catch (error) {
            console.error("Error in cancelling the tutoring session. ", error)
        }
        setIsCancelling(false)
    }

    // CONFIRM THE SESSION
    const [isConfirming, setIsConfirming] = useState(false)
    const handleConfirm = async () => {
        if (!sessionInfo) {setCalendarError("Unable to confirm the session") ; return}

        try {
            setIsConfirming(true) ; setCalendarError("")

            const response = await confirmSession(sessionInfo.id, authedFetch)
            await refreshSessions()
            setAPIResponse(response)
        } catch (error) {
            setCalendarError(error instanceof Error ? error.message : "Failed to confirm the session.")
        } finally {
            setIsConfirming(false)
        }
    }


    // CLOSE THE MENU 
    const handleClose  = () => {
        setPendingEvent(null)
        setSessionInfo({id: "", date: "", start: "", duration: 60})
        setIsMenuOpen(false)
        setCalendarError("")
        setAPIResponse(null)
    }


    const eventMethods = {
        "isMenuOpen": isMenuOpen,
        "menuMode": menuMode, 
        "handleDateSelect": handleDateSelect, 
        "handleAddEvent": handleAddEvent, 
        "handleSchedule": handleSchedule, 
        "handleEventClick": handleEventClick, 
        "clickReschedule": clickReschedule, 
        "handleUpdateSession": handleUpdateSession, 
        "handleClose": handleClose, 
        "clickCancel": clickCancel, 
        "handleCancel": handleCancel, 
        "handleConfirm": handleConfirm, 
        "apiResponse": apiResponse
    }

    const statusProps = {
        "isLoading": isLoading, 
        "isScheduling": isScheduling, 
        "isCancelling": isCancelling, 
        "isConfirming": isConfirming, 
        "calendarError": calendarError, 
        "setCalendarError": setCalendarError
    }

    return { 
        todayString, timezone, sessions, pendingEvent, selectedEvent, 
        selectedDatesInfo, timeSlots, 
        sessionInfo, fieldChange,
        eventMethods, statusProps
    }
}