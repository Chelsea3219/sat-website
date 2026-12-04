"use client"
import { useState } from "react";
import RenderFormField from "@/shared/components/RenderFormField";



export default function AccountClient() {

    const [accountForm, setAccountForm] = useState()



    return (

        <div className="w-full h-full">
            <div className="flex flex-col gap-6 ">

                {/* Header and description */}
                <div>
                </div>


                {/* Account information 
                
                <div className="w-full grid grid-col-2 md:grid-cols-4 gap-2 ">
                                <RenderFormField label="Section" value={question.section} type="select" options={["math", "reading"]} fieldChangeAction={(value) => fieldChangeAction("section", value)} labelStyle={labelStyle}/>
                                <RenderFormField label="Topic" value={question.topic} type="select" options={question.section === 'math' ? mathTopics : readingTopics} fieldChangeAction={(value) => fieldChangeAction("topic", value)} labelStyle={labelStyle}/>
                                <RenderFormField label="Difficulty" value={question.difficulty ?? ""} type="select" options={["easy", "medium", "hard"]} fieldChangeAction={(value) => fieldChangeAction("difficulty", value)}labelStyle={labelStyle}/>
                                <RenderFormField label="Question Type" value={question.question_type ?? ""} type="select" options={["free response", "multiple choice"]} fieldChangeAction={(value) => fieldChangeAction("question_type", value)} labelStyle={labelStyle}/>
                            </div>
                */}

                <div>

                    {/* First and Last Name */}
                    <div>

                    </div>

                    {/* Email, Phone, Prefferent   */}

                    {/* School, State, Grade_level */}

                    {/*  */}

                </div>
            </div>
        </div>
    )
}