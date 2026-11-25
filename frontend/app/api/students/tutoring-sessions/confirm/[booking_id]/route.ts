

import { NextResponse } from 'next/server'
import { withActiveSubscription} from '@/lib/auth';


export const  PATCH = withActiveSubscription<{booking_id:string}>( async (req, ctx, {token}) =>  {

    try {
        const { booking_id } = await ctx.params;
        console.log("booking_id", booking_id)

        if (!booking_id) return NextResponse.json({error: "No booking id."}, {status: 400})

        // Forward question to save in the bronze and silver layer
        const baseURL = process.env.FASTAPI_URL
        const response = await fetch(`${baseURL}/api/students/tutoring-sessions/confirm/${encodeURIComponent(booking_id)}`, {
            method: 'PATCH',
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, },
        })

        const data = await response.json()
        console.error("FastAPI response: ", JSON.stringify(data, null, 2))

        if (!response.ok) return NextResponse.json(data, {status: response.status})

        return NextResponse.json(data)

    } catch (err) {
        console.error("error: ", err)
        return NextResponse.json({error: 'Failed to confirm the event and save information in the db.'}, {status: 500});
    }
})