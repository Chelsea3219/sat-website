

import { NextResponse } from 'next/server'
import { withActiveSubscription} from '@/lib/auth';


export const  POST = withActiveSubscription( async (req, _ctx, {token}) =>  {

    try {
        const cancellationInfo = await req.json()

        if (!cancellationInfo)
            return NextResponse.json({error: "No event information."}, {status: 400})

        // Forward question to save in the bronze and silver layer
        const baseURL = process.env.FASTAPI_URL
        const response = await fetch(`${baseURL}/api/students/tutoring-sessions/cancel`, {
            method: 'POST',
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, },
            body: JSON.stringify(cancellationInfo)
        })

        const data = await response.json()
        console.error("FastAPI response: ", JSON.stringify(data, null, 2))

        if (!response.ok) return NextResponse.json(data, {status: response.status})

        return NextResponse.json(data)

    } catch (err) {
        console.error("error: ", err)
        return NextResponse.json({error: 'Failed to book event and save information in the db.'}, {status: 500});
    }
})