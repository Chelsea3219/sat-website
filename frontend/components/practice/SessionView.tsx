import { formatShortName } from "@/utils/formatting/renderFormattedText";
import { SessionInfo } from "@/types/appointments";
import { colorMap } from "@/utils/formatting/renderColor";


type ViewProps  = {
    sessionInfo: SessionInfo | null
    dateString: string 
    isAdmin: boolean
}


export default function SessionView({sessionInfo, dateString, isAdmin}: ViewProps) {
    if (!sessionInfo || !sessionInfo.start) return 

    const fullName = formatShortName(sessionInfo?.fullName)
    
    const color = colorMap[sessionInfo?.status ?? 'PENDING'] ?? "#000000";


    return (
        <>
            <div className="flex flex-col space-y-4">
                <div className="flex flex-row justify-between">
                    <div>
                        <p
                            style={{ color: isAdmin ? "#0f1545" : color }}
                            className="text-2xl font-semibold tracking-wide"
                        >
                            {isAdmin ? fullName : sessionInfo.status}.
                        </p>                        
                        <p className="text-gray-400 font-semibold text-sm">{sessionInfo?.duration} min</p>
                        {isAdmin && <p style={{color:color}} className="font-semibold">{sessionInfo.status}</p>}
                    </div>

                    <div className="justify-end text-right">
                        <p className="text-[#0f1545] tracking-wid font-semibold text-lg">{dateString}</p>
                        <p className="text-sm">{sessionInfo.start.slice(0,5)} - {sessionInfo.end}</p>
                    </div>

                    <div>
                        <p>The session link will appear 4 hours before the start time.</p>
                    </div>
                </div>
            </div>
        </>
    )
}