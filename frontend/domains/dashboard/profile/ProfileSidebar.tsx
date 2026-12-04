"use client"

import "@/css/navigation/practice-sidebar.css"
import Link from 'next/link'
import {usePathname} from "next/navigation";
import {CircleUserRound, PencilRuler, Settings, IdCard, CircleQuestionMark} from "lucide-react"

export default function ProfileSidebar() {
    const pathname = usePathname(); // grabs the current URL path 
    return (
        <>
            <div className="w-full h-full">
                <div className="flex flex-col gap-6 items-end">
                    {[
                        {label: "Account", href:"/dashboard/profile/account", Icon:CircleUserRound}, 
                        {label: "Learning", href:"/dashboard/profile/learning", Icon:PencilRuler}, 
                        {label: "Membership", href:"/dashboard/profile/membership", Icon:IdCard}, 
                        {label: "Settings", href:"/dashboard/profile/settings", Icon:Settings}, 
                        {label: "Help", href:"/dashboard/profile/help", Icon:CircleQuestionMark}, 
                    ].map(({label, href, Icon}) => {
                        const isActive = pathname.startsWith(href)

                        return (
                            <Link 
                                href={href}
                                key={label} 
                                className={`
                                    flex flex-row gap-4 items-center cursor-pointer ${isActive ? "font-semibold text-xl text-accentDark" : "text-gray-500"}`}
                            >

                                <Icon className="shrink-0"/>
                                <p className="hidden md:block text-lg tracking-wider">{label}</p>

                            </Link>
                        )
                    })}
                </div>
            </div>
        </>
    )
}