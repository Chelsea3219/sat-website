"use client"

import { createContext, useContext, ReactNode } from "react"
import useStudentInformation from "@/domains/students/hooks/useStudentInformation";
import { useAuth, useUser } from "@clerk/nextjs"



function useUserInformation() {
    const {isLoaded: isAuthLoaded, sessionId, isSignedIn} = useAuth();
    const { isLoaded: isUserLoaded, user } = useUser()
    const isLoaded = isAuthLoaded && isUserLoaded
    
    const role = user?.publicMetadata.role as string | undefined
    const isAdmin = role === "admin"

    const studentInformation = useStudentInformation(isLoaded, isSignedIn)

    return {...studentInformation, isLoaded, sessionId, isSignedIn, isAdmin}
}

type UserInformationContextType = ReturnType<typeof useUserInformation>

const UserInformationContext = createContext<UserInformationContextType | null>(null)

export function UserInformationProvider({ children }: { children: ReactNode }) {
    const data = useUserInformation()
    
    return (
        <UserInformationContext.Provider value={data}>
            {children}
        </UserInformationContext.Provider>
    )
}

export function useUserInformationContext() {
    const ctx = useContext(UserInformationContext)
    if (!ctx) {
        throw new Error("useUserInformationContext must be used within a UserInformationProvider")
    }
    return ctx
}