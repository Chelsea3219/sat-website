import { UserInformationProvider } from "@/domains/students/StudentInformationContext"



export default function RegisterLayout({ children }: { children: React.ReactNode }) {
    return <UserInformationProvider>{children}</UserInformationProvider>
}