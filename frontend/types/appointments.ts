import { StudentInfo } from "./students"
import type { DateSelectInfo, EventClickInfo} from "@fullcalendar/react";


export type TutoringSessions = {
    id: number 
    booking_id: string 
    clerk_id: string
    session_duration: number 
    credits_used: number
    status: string
    start_time: string 
    end_time: string 
    created_at: string 
    updated_st: string
    full_name?: string
    updateReason?: string
    meeting_link?: string
    
}

export type StudentSessions = {
    session: TutoringSessions
    student: StudentInfo
}

export type CalendarSessions = TutoringSessions[] | StudentSessions[]

export type SessionStatus = 'PENDING' | 'RESCHEDULED' | 'CANCELLED' | 'CONFIRMED' | undefined | 'COMPLETED'


export type SessionInfo = {
    id: string
    fullName?: string
    date: string
    start: string 
    end?: string
    duration: number
    updateReason?: string
    status?: string
}

export type SelectedDatesInfo = {
    value: string
    day: string
    monthDate: string 
}

export type EventMethods = {
    isMenuOpen: boolean
    menuMode: 'create' | 'edit' | 'view' | 'cancel'
    handleDateSelect: (info: DateSelectInfo) => void 
    handleAddEvent: () => void 
    handleSchedule: () => void 
    handleEventClick: (info: EventClickInfo) => void 
    clickReschedule: () => void 
    handleUpdateSession: () => void 
    handleClose: () => void 
    clickCancel: () => void 
    handleCancel: () => void 
    handleConfirm: () => void
    apiResponse: APIResponse | null
}


export type FormattedSessionInfo = {
    id: string 
    full_name?: string
    start: string
    end: string
    duration: number 
    updateReason?: string
}


export type StatusProps = {
    isLoading: boolean
    isScheduling: boolean
    isCancelling: boolean
    isConfirming: boolean
    calendarError: string
    setCalendarError: (value: string) => void 
}


export type APIResponse = {
    message: string
    booking_id: string 
    start_time: string 
    status: SessionStatus
    credits_reserved: number 
    available_credits: number 
}