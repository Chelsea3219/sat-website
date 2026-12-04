import type { StudentInfo, RegistrationForm} from "@/domains/students/types"

// Calls the API to register new users in the dataframe
export async function registerUser(userInfo: RegistrationForm) {
    const response = await fetch("api/register", {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(userInfo),
    })
    
    if (!response.ok) {
        const text = await response.text()
        console.error("API error:", response.status, text)
        throw new Error("Failed to register student's information")
    }
    const data = await response.json()
    return data
}