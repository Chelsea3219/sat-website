import { X, RotateCwFadingClock, CalendarSync, CheckCircle2} from "lucide-react";
import { SessionInfo, SelectedDatesInfo, EventMethods, StatusProps, TimeSlotOption} from "@/types/appointments";
import SessionEditor from "./SessionEditor";
import SessionView from "./SessionView";
import SessionButtons from "./SessionButtons";
import ErrorMessage from "@/components/ui/ErrorMessage";
import { parseTimestamp } from "@/utils/formatting/renderDate";



type EventDetail = {
    isAdmin: boolean
    statusProps: StatusProps 
    selectedDatesInfo: SelectedDatesInfo[]
    selectedDaySlots: TimeSlotOption[]
    sessionInfo: SessionInfo | null
    fieldChange: <K extends keyof SessionInfo>(field: K, value: SessionInfo[K]) => void 
    onClose: () => void 
    eventMethods: EventMethods
}


const TITLE_STYLE = "text-[#0f1545] text-md font-semibold tracking-wide"



export default function ScheduleSessionMenu({
    isAdmin, selectedDaySlots, selectedDatesInfo, sessionInfo, fieldChange, onClose, eventMethods, statusProps
}:EventDetail) {
    if (!sessionInfo) return 

    const [year, month, day] = sessionInfo.date.split("-").map(Number);

    const dateString = new Date(year, month - 1, day).toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
    });

    const formattedDate = eventMethods.apiResponse ? new Date(parseTimestamp(eventMethods.apiResponse.start_time)).toLocaleDateString("en-US", {
        weekday: 'short',   // "Monday" (use 'short' for "Mon")
        year: 'numeric',   // "2026"
        month: 'long',     // "November" (use 'short' for "Nov" or '2-digit' for "11")
        day: 'numeric',    // "30"
        hour: 'numeric',   // "4"
        minute: '2-digit', // "37"
        hour12: true       // "PM" (set to false for 24-hour time)
    }) : null 

    return (
        <div className="absolute right-2 top-20 z-50 w-80 max-h-[75vh]">
            <div
                className="bg-white shadow-lg border border-secondary shadow-secondary rounded-2xl overflow-hidden"
                role="alert"
            >
                {/* Header */}
                <div className="flex justify-end border-b border-secondary px-3 py-1 bg-gray-50">
                    <X 
                        onClick={onClose}
                        strokeWidth={2} 
                        className="w-7 h-7 text-red-500 border border-transparent rounded-full p-1 hover:bg-red-100 hover:font-semibold cursor-pointer"
                    />
                </div>


                {/* SESSION DETAILS */}
                <div className="flex flex-col space-y-4 px-4 pt-2 pb-4 w-full">

                    {eventMethods.apiResponse ? (
                        <div className="flex items-center justify-center flex-col-reverse space-x-2">
                            <p className="text-center font-semibold text-base text-gray-400">{formattedDate}</p>
                            {eventMethods.apiResponse.status === 'PENDING' ? (
                                <RotateCwFadingClock className="w-10 h-10"/>
                            ) : eventMethods.apiResponse.status === 'CANCELLED' ? (
                                <X />
                            ) : eventMethods.apiResponse.status === 'RESCHEDULED' ? (
                                <CalendarSync />
                            ) : (
                                <CheckCircle2 />
                            )}
                            <p className="text-xl text-center font-semibold">{eventMethods.apiResponse.message}</p>
                        </div>

                    ) : eventMethods.menuMode === 'view' ? (
                        <SessionView
                            sessionInfo={sessionInfo}
                            dateString={dateString}
                            isAdmin={isAdmin}
                        />
                    ) : eventMethods.menuMode === 'cancel' ? (
                        <>
                            <SessionView
                                sessionInfo={sessionInfo}
                                dateString={dateString}
                                isAdmin={isAdmin}
                            />

                            <div className="w-full">
                                <p className={TITLE_STYLE}>Cancellation Reason</p>
                                <textarea
                                    rows={3}
                                    value={sessionInfo?.updateReason ?? ""}
                                    placeholder="Enter the reason for cancelling the session."
                                    onChange={e => fieldChange("updateReason", e.target.value)}
                                    className="border border-secondary p-2 w-full"
                                />
                            </div>

                            {statusProps.calendarError && (
                                <ErrorMessage error={statusProps.calendarError} onDismiss={() => statusProps.setCalendarError("")} fillsPage={false}/>
                            )}
                        </>
                    ) : (
                        <>
                            <SessionEditor
                                sessionInfo={sessionInfo}
                                selectedDatesInfo={selectedDatesInfo}
                                selectedDaySlots={selectedDaySlots}
                                fieldChange={fieldChange}
                                menuMode={eventMethods.menuMode}
                            />

                            {statusProps.calendarError && (
                                <ErrorMessage error={statusProps.calendarError} onDismiss={() => statusProps.setCalendarError("")} fillsPage={false}/>
                            )}
                        </>
                    )}
                </div>

                <SessionButtons eventMethods={eventMethods} statusProps={statusProps} sessionInfo={sessionInfo}/>
            </div>
        </div>
    )
}