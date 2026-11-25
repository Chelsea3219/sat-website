import { FormattedSessionInfo } from "@/types/appointments"
import type { AuthedFetch } from "@/lib/fetchWithFreshToken";


export async function fetchSessions() {

    const response = await fetch(`/api/students/tutoring-sessions/calendar`, {
        method: 'GET'
    })

    if (!response.ok) {
        const text = await response.text()
        console.error("API Error", response.status, text)
        throw new Error("Failed ")
    }
    const data = await response.json()
    return data 
}


export async function scheduleSession(formattedSessionInfo: FormattedSessionInfo, authedFetch: AuthedFetch=fetch) {
    if (!formattedSessionInfo) return 

    const response = await authedFetch(`/api/students/tutoring-sessions/schedule`, {
        method: 'POST', 
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(formattedSessionInfo)
    })

    const data = await response.json();
    if (!response.ok) {
        const text = await response.text()
        console.error("API Error", response.status, text)
        throw new Error(data.detail || "Failed to schedule appointment.")
    }
    return data 
}



export async function rescheduleSession(formattedSessionInfo: FormattedSessionInfo, authedFetch: AuthedFetch=fetch) {
    if (!formattedSessionInfo) return 
    console.log("frontend API function is called.")

    const response = await authedFetch(`/api/students/tutoring-sessions/reschedule`, {
        method: 'POST', 
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(formattedSessionInfo)
    })

    const data = await response.json();
    if (!response.ok) {
        const text = await response.text()
        console.error("API Error", response.status, text)
        throw new Error(data.detail || "Failed to schedule appointment.")
    }
    return data 
}


export async function cancelSession(booking_id: string, update_reason: string , authedFetch: AuthedFetch=fetch) {
    if (!booking_id || !update_reason) return 

    const cancellation_info = { booking_id: booking_id, update_reason: update_reason }

    const response = await authedFetch(`/api/students/tutoring-sessions/cancel`, {
        method: 'POST', 
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(cancellation_info)
    })
    if (!response.ok) {
        const text = await response.text()
        console.error("API Error", response.status, text)
        throw new Error("Unable to cancel appointment.")
    }
    return await response.json()
}



export async function confirmSession(booking_id: string, authedFetch: AuthedFetch=fetch) {

    const response = await authedFetch(`/api/students/tutoring-sessions/confirm/${encodeURIComponent(booking_id)}`, {
        method: 'PATCH', 
    })

    if (!response.ok) {
        const text = await response.text()
        console.error("API Error", response.status, text)
        throw new Error("Unable to confirm appointment.")
    }
    return await response.json()
}

