import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/react/daygrid";
import interactionPlugin from "@fullcalendar/react/interaction";
import themePlugin from "@fullcalendar/react/themes/monarch";

import "@fullcalendar/react/skeleton.css";
import "@fullcalendar/react/themes/monarch/theme.css";
import "@fullcalendar/react/themes/monarch/palettes/purple.css";
import type { DateSelectInfo } from "@fullcalendar/react";

import { TutoringSessions, SessionInfo, SelectedDatesInfo, EventMethods, StatusProps} from "@/types/appointments";
import { formatShortName } from "@/utils/formatting/renderFormattedText";
import ScheduleSessionMenu from "@/components/practice/ScheduleSessionMenu";
import { businessHours } from "@/utils/business";
import { colorMap } from "@/utils/formatting/renderColor";


type Props = {  
    todayString: string   
    timezone: string 
    sessions: TutoringSessions[]
    onRefresh?: () => Promise<void>
    isAdmin: boolean

    selectedDatesInfo: SelectedDatesInfo[]
    timeSlots: string[]

    sessionInfo: SessionInfo | null
    fieldChange: <K extends keyof SessionInfo>(field: K, value: SessionInfo[K]) => void
    eventMethods: EventMethods
    statusProps: StatusProps 
}


export default function AppointmentScheduler({
    todayString, timezone, sessions, isAdmin, selectedDatesInfo, timeSlots, eventMethods, sessionInfo, fieldChange, statusProps}: Props) {

    // TODO add more variations when you add rescheduled, pending, and confirmed to the status
    const calendarEvents = sessions.map(session => {
        const status = String(session.status ?? "").trim().toUpperCase();
        const color = colorMap[status] ?? "#000000";

        return {
            id: String(session.booking_id),

            title: isAdmin && session.full_name
                ? formatShortName(session.full_name)
                : "Session",

            start: session.start_time,
            end: session.end_time,

            color: color,
            backgroundColor: color,
            borderColor: color,
            textColor: "#ffffff",

            editable: ["BOOKED", "RESCHEDULED"].includes(status),
        };
    });


    return (
        <>
            <div className="calendar-container relative">

                <FullCalendar
                    timeZone={timezone}
                    className="prepforward-calendar"
                    plugins={[themePlugin, interactionPlugin, dayGridPlugin]}
                    initialView="dayGridMonth"
                    initialDate={todayString}

                    headerToolbar={{
                        start: 'add prev,today,next',
                        center: 'title',
                        end: 'dayGridMonth,dayGridWeek',
                    }}
                    buttons={{
                        add: {
                            text: 'Add Event',
                            click: eventMethods.handleAddEvent
                        },
                    }}

                    businessHours={businessHours} // Visially highlights available hours (particularly in time-grid views)
                    eventConstraint={businessHours} // Prevents selecting dates outside availability
                    //selectConstraint={businessHours} // Prevents dragging dates outside availability 

                    nowIndicator={true}
                    editable={true}
                    selectable={true}
                    select={eventMethods.handleDateSelect}
                    selectMirror={true}

                    events={calendarEvents}
                    eventClick={eventMethods.handleEventClick}
                />

                {eventMethods.isMenuOpen  && 
                    <ScheduleSessionMenu
                        isAdmin={isAdmin}
                        statusProps={statusProps}
                        selectedDatesInfo={selectedDatesInfo}
                        timeSlots={timeSlots}
                        sessionInfo={sessionInfo}
                        fieldChange={fieldChange}
                        onClose={eventMethods.handleClose}
                        eventMethods={eventMethods}
                    />
                }
            </div>
        </>
    );
}
