"use client"

import "@/css/tab-window.css"
import AppointmentScheduler from "../practice/homepage/AppointmentScheduler"
import {useUserInformationContext} from "@/contexts/StudentInformationContext"
import useAppointmentScheduler from "@/hooks/dashboard/useAppointmentScheduler"
import { Calendar1, ShoppingCart, Laptop} from "lucide-react"
import Link from "next/link"
import CircleLoadingAnimation from "../ui/loading-animation/circleLoadingAnimation"




export default function PracticeHomepage() {

    const {todayString, timezone, sessions, selectedDaySlots, selectedDatesInfo, sessionInfo, fieldChange, eventMethods, statusProps} = useAppointmentScheduler()

    const {studentInfo, studentAccess, isFetched, isAdmin} = useUserInformationContext()   
    if (!studentInfo || !studentAccess) return

    const availableCredits = eventMethods.apiResponse ? eventMethods.apiResponse.available_credits : (studentAccess?.credits_remaining??0) - (studentAccess?.credits_reserved??0)

    const cardClass = 'border-2 rounded-lg p-1'

    
    return (
        <div className="w-full h-full min-h-150 overflow-y-auto border border-primary bg-white rounded-lg px-8 py-4 ">
            {(!statusProps.isLoading || !isFetched) 
                ? 
                    <div className="space-y-4">

                        {/* Calender to book sessions */}
                        {studentAccess?.can_book && 
                            <div className={`border-primary bg-primary/40 ${cardClass}`}>
                                <AppointmentScheduler 
                                    todayString = {todayString}
                                    timezone={timezone}
                                    selectedDatesInfo={selectedDatesInfo ?? null}
                                    selectedDaySlots={selectedDaySlots}
                                    sessionInfo={sessionInfo}
                                    fieldChange={fieldChange}
                                    sessions={sessions} 
                                    isAdmin={isAdmin} 
                                    eventMethods={eventMethods}
                                    statusProps={statusProps}
                                />
                            </div>
                        }

                        {/* Sessions & Days Remaining and Buy more sessions */}
                        <div className="grid grid-cols-3 space-x-4">
                            {[
                                {label:"Available Credits", value: availableCredits, Icon: Laptop, borderClass:"border-orange-500 bg-orange-500/40", iconClass:"text-orange-500"},
                                {label:"Buy More Sessions", value:"",Icon:ShoppingCart, link:"/stripe", borderClass:"border-primaryOne bg-primaryOne/40", iconClass:"text-primaryOne"},
                                {label:"Days Remaining", value:studentAccess.days_remaining, Icon: Calendar1, borderClass:"border-accent bg-accent/40", iconClass:"text-accent"},
                            ].map(({label, value, Icon, link, borderClass, iconClass}) => (
                                <div key={label} className={`${cardClass} ${borderClass}`}>
                                    <div className="bg-white rounded-md p-2 flex flex-row items-center space-x-2 h-full">
                                        <Icon className={`w-10 h-10 ${iconClass}`}/>
                                        <div>
                                            {!link 
                                                ? (
                                                    <>
                                                        <p className={`uppercase text-sm font-semibold ${iconClass}`}>{label}</p>
                                                        <p className="text-center font-semibold">{value}</p>
                                                    </>
                                                ) : <Link href="" className={`uppercase text-sm font-semibold cursor-pointer ${iconClass}`}>{label}</Link>
                                            }
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                : 
                <>
                    <CircleLoadingAnimation/>
                </>}
        </div>
    )
}

