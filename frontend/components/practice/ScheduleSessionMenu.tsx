import { X, RotateCwFadingClock, CalendarSync, CheckCircle2, Hourglass} from "lucide-react";
import { SessionInfo, SelectedDatesInfo, EventMethods, StatusProps} from "@/types/appointments";
import { formatShortName } from "@/utils/formatting/renderFormattedText";
import SessionEditor from "./SessionEditor";
import SessionView from "./SessionView";
import ErrorMessage from "@/components/ui/ErrorMessage";
import { stat } from "fs";



type EventDetail = {
    isAdmin: boolean
    statusProps: StatusProps 
    selectedDatesInfo: SelectedDatesInfo[]
    timeSlots: string[]
    sessionInfo: SessionInfo | null
    fieldChange: <K extends keyof SessionInfo>(field: K, value: SessionInfo[K]) => void 
    onClose: () => void 
    eventMethods: EventMethods
}


const TITLE_STYLE = "text-[#0f1545] text-md font-semibold tracking-wide"



export default function ScheduleSessionMenu({
    isAdmin, timeSlots, selectedDatesInfo, sessionInfo, fieldChange, onClose, eventMethods, statusProps
}:EventDetail) {
    if (!sessionInfo) return 

    const [year, month, day] = sessionInfo.date.split("-").map(Number);

    const dateString = new Date(year, month - 1, day).toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
    });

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
                            <p className="text-center font-semibold text-lg">{new Date(eventMethods.apiResponse.start_time).toDateString()}</p>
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
                                timeSlots={timeSlots}
                                fieldChange={fieldChange}
                                menuMode={eventMethods.menuMode}
                            />

                            {statusProps.calendarError && (
                                <ErrorMessage error={statusProps.calendarError} onDismiss={() => statusProps.setCalendarError("")} fillsPage={false}/>
                            )}
                        </>
                    )}
                </div>
                

                {/* CANCEL OR CONFIRM THE SESSION */}
                <div className="flex flex-col w-full px-3 py-3 border-t border-secondary bg-gray-50 gap-2">
                    
                    {/* CONFIRM OR CANCEL THE SESSION */}
                    <div className="flex flex-row gap-2">
                        <button
                            type="button"
                            onClick={eventMethods.handleConfirm}
                            disabled={sessionInfo.status === 'CONFIRMED' || sessionInfo.status === 'CANCELLED'}
                            className="w-full rounded-xl p-2 border border-green-600 text-green-600 hover:bg-green-50 font-semibold disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                            {statusProps.isConfirming ? 'Confirming' : 'Confirm'}
                        </button>
                        <button
                            type="button"
                            onClick={
                                eventMethods.menuMode === 'view' 
                                    ? eventMethods.clickCancel 
                                    : eventMethods.menuMode === 'cancel' 
                                        ? eventMethods.handleCancel 
                                        : eventMethods.handleClose
                            }
                            disabled={sessionInfo.status === 'CANCELLED'}
                            className="w-full rounded-xl p-2 border border-red-600 text-red-600 hover:bg-red-50 font-semibold disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            {(statusProps.isCancelling && eventMethods.menuMode === 'cancel') ? 'Cancelling' : 'Cancel Session'}
                        </button>
                    </div>

                    {/* RESCHEDULE THE SESSION */}
                    <button
                        type="button"
                        onClick={eventMethods.menuMode ==='create' ? eventMethods.handleSchedule : eventMethods.menuMode === 'view' ? eventMethods.clickReschedule : eventMethods.handleUpdateSession}
                        disabled={!sessionInfo?.date || !sessionInfo?.start || sessionInfo.status === "CANCELLED" || eventMethods.apiResponse !== null }
                        className="w-full rounded-xl p-2 border bg-[#0f1545] text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {statusProps.isScheduling
                            ? eventMethods.menuMode === 'create'
                                ? 'Booking...'
                                : 'Updating...'
                            : eventMethods.menuMode === 'create'
                                ? 'Book Session'
                                : 'Reschedule'
                        }
                    </button>
                </div>

            </div>
        </div>
    )
}