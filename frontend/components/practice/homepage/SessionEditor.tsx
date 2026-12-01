import { SessionInfo, SelectedDatesInfo, TimeSlotOption} from "@/types/appointments";

// STYLE
const TITLE_STYLE = "text-[#0f1545] text-md font-semibold tracking-wide"
const BUTTON_STYLE = "flex flex-row rounded-2xl w-full overflow-hidden border border-secondary divide-x divide-secondary";
const TEXT_STYLE = "flex flex-col justify-center text-center font-semibold w-full"
const DYNAMIC_CHANGE = (isSelected: boolean) => `
    flex flex-col justify-center text-center font-semibold w-full
    ${isSelected ? "bg-primaryOne border-primaryOne text-white font-bold" : "text-[#0f1545]"}
`



// INPUTS
type EventDetail = {
    selectedDatesInfo: SelectedDatesInfo[]
    selectedDaySlots: TimeSlotOption[]
    sessionInfo: SessionInfo | null
    fieldChange: <K extends keyof SessionInfo>(field: K, value: SessionInfo[K]) => void 
    menuMode: 'create' | 'view' | 'edit' | 'cancel'
} 

export default function SessionEditor({selectedDatesInfo, sessionInfo, fieldChange, selectedDaySlots, menuMode}: EventDetail) {

    return (

        <div>
            <div className="flex flex-col space-y-4 h-100 overflow-y-auto">
                {/* DATE */}
                <div className="w-full">
                    <p className={TITLE_STYLE}>Date</p>
                    <div className={`${BUTTON_STYLE} h-14`}>
                        {selectedDatesInfo.map(({ value, day, monthDate}) => {
                            const isSelected = sessionInfo?.date === value
                            return (
                                <button 
                                    key={day}
                                    type="button"
                                    onClick={() => {fieldChange("date", value)}}
                                    className={DYNAMIC_CHANGE(isSelected)}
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
                    <div className={`${BUTTON_STYLE} h-12`}>
                        {[60, 120].map((min) => {
                            const isSelected = sessionInfo?.duration === min
                            return (
                                <button
                                    key={min}
                                    type="button"
                                    onClick={() => {fieldChange("duration", min); fieldChange("start", "")}}
                                    className={DYNAMIC_CHANGE(isSelected)}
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
                        {selectedDaySlots.map((ts) => {
                            const isSelected = sessionInfo?.start === ts.value
                            return (
                                <button 
                                    key={ts.value} 
                                    type="button"
                                    onClick={() => fieldChange("start", ts.value)}
                                    className={`rounded-xl border h-10 flex items-center justify-center font-semibold text-sm ${isSelected ? "bg-primaryOne border-primaryOne text-white font-bold" : "text-[#0f1545] border-secondary"}`}
                                >
                                    {ts.label}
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