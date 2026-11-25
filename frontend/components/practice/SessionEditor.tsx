import { SessionInfo, SelectedDatesInfo, EventMethods} from "@/types/appointments";

// STYLE
const TITLE_STYLE = "text-[#0f1545] text-md font-semibold tracking-wide"
const BUTTON_STYLE = "flex flex-row rounded-2xl border border-secondary w-full"
const TEXT_STYLE = "flex flex-col justify-center text-center font-semibold w-full"


// INPUTS
type EventDetail = {
    selectedDatesInfo: SelectedDatesInfo[]
    timeSlots: string[]
    sessionInfo: SessionInfo | null
    fieldChange: <K extends keyof SessionInfo>(field: K, value: SessionInfo[K]) => void 
    menuMode: 'create' | 'view' | 'edit' | 'cancel'
} 

export default function SessionEditor({selectedDatesInfo, sessionInfo, fieldChange, timeSlots, menuMode}: EventDetail) {

    return (

        <div>
            <div className="flex flex-col space-y-4 h-100 overflow-y-auto">
                {/* DATE */}
                <div className="w-full">
                    <p className={TITLE_STYLE}>Date</p>
                    <div className={`${BUTTON_STYLE} overflow-hidden`}>
                        {selectedDatesInfo.map(({ value, day, monthDate}) => {
                            const isSelected = sessionInfo?.date === value
                            return (
                                <button 
                                    key={day}
                                    type="button"
                                    onClick={() => {fieldChange("date", value)}}
                                    className={`${TEXT_STYLE} ${isSelected ? "bg-[#0f1545] text-white" : "text-[#0f1545]"}`}
                                >
                                    <span className="font-semibold">{day}</span>
                                    <span className="text-sm">{monthDate}</span>
                                </button>
                            )
                        })}
                    </div>
                </div>


                {/* LENGTH */}
                <div className="w-full">
                    <p className={TITLE_STYLE}>Duration</p>
                    <div className={`${BUTTON_STYLE} h-10 overflow-hidden`}>
                        {[60, 120].map((min) => {
                            const isSelected = sessionInfo?.duration === min
                            return (
                                <button
                                    key={min}
                                    type="button"
                                    onClick={() => {fieldChange("duration", min); fieldChange("start", "")}}
                                    className={`${TEXT_STYLE} ${isSelected ? "bg-[#0f1545] text-white" : "text-[#0f1545]"}`}
                                >
                                    {min} min
                                </button>
                            )   
                        })}
                    </div>
                </div>


                {/* TIME */}
                <div className="w-full">
                    <p className={TITLE_STYLE}>Start</p>
                    <div className={`grid grid-cols-3 gap-2 h-50 overflow-y-auto`}>
                        {timeSlots.map((ts) => {
                            const isSelected = sessionInfo?.start === ts 
                            return (
                                <button 
                                    key={ts} 
                                    type="button"
                                    onClick={() => fieldChange("start", ts)}
                                    className={`rounded-xl border border-secondary h-10 flex items-center justify-center font-semibold text-sm ${isSelected ? "bg-[#0f1545] text-white" : "text-[#0f1545]"}`}
                                >
                                    {ts}
                                </button>
                            )
                        })}
                    </div>
                </div>

                {/* RESCHEDULE REASON */}
                {(menuMode === 'edit') && (
                    <div className="w-full">
                        <p className={TITLE_STYLE}>Reschedule Reason</p>
                        <textarea 
                            rows={3}
                            value={sessionInfo?.updateReason ?? ""} 
                            placeholder="Enter the reseaon for rescheduling the session."
                            onChange={e => fieldChange("updateReason", e.target.value)}
                            className="border border-secondary p-2 w-full "
                        />
                    </div>
                )}
            </div>
        </div>
    )
}