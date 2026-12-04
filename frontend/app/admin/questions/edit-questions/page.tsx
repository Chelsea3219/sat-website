"use client"

import {useState} from "react";
import MathQuestionEditor from "@/domains/admin/questions/clients/MathQuestionEditor";
import ReadingQuestionEditor from "@/domains/admin/questions/clients/ReadingQuestionEditor";
import AdminHeader from "@/domains/admin/navigation/AdminHeader";
import ErrorMessage from "@/shared/components/ErrorMessage";
import useEditorNavigation from "@/domains/admin/questions/hooks/useEditorNavigation"
import useQuestionEditor from "@/domains/admin/questions/hooks/useQuestionEditor";
import useFileUploader from "@/domains/admin/questions/hooks/useFileUploader"
import Preview from "@/domains/admin/questions/ui/Preview";
import CircleLoadingAnimation from "@/shared/components/ui/loading-animation/circleLoadingAnimation"; 
import SearchBar from "@/domains/admin/questions/ui/SearchBar"
import useQuestionSearch from "@/domains/admin/questions/hooks/useQuestionSearch";


const buttonClass = "rounded-xl min-w-20 py-1 text-md font-semibold border-2 hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer "


export default function Page () {

    const {search, hasSearched, questions, setQuestions, searchError, setSearchError, loading,  handleSearchChange, handleSearch} = useQuestionSearch({reviewed:false, loadOnMount: true})

    const { error,setError, currentIndex, nextIndex, previousIndex, completedQuestions, saving, saveQuestion, handleSave, resetNavigation } = useEditorNavigation({questions, setQuestions, getQuestionId: (question) => question.question_id})

    // New search: fetch, then start navigation from the first question
    const onSearch = async () => {
        if (await handleSearch()) resetNavigation()
    }

    const pageError = error || searchError
    const dismissError = () => { setError(""); setSearchError("")}

    const currentQuestion = questions[currentIndex]?.question ?? null
    const [uploading, setUploading] = useState(false)
    const [deleting, setDeleting] = useState(false)
    const diagramUploader = useFileUploader()
    const [preview, setPreview] = useState(false)
    
    const { form, fieldChange, mcFieldChange, mcChangeAll, handleImageUpload, handleDeleteQuestion} = useQuestionEditor(currentQuestion ?? null)

    // Open the preview without uploading anything
    const handleOpenPreview = () => {
        if (completedQuestions.length ===0) return 
        setError("")
        setPreview(true)
    }

    // Confirm the preview and upload the staged questions
    const handleConfirmSave = async() => {
        if (uploading || completedQuestions.length===0) return 
        setUploading(true)
        setError("")

        try {
            await handleSave(completedQuestions)
            setPreview(false)
        } catch (error) {
            console.error("Unable to save question.", error)
            setError("Failed to save question. Please try again.")
            return false 
        } finally {
            setUploading(false)
        }

    }

    // Continue the question
    const handleDismiss = () => setPreview(false) 

    // Save one question into the queue
    const handleSaveQuestionClick = async () => {
        try{
            const ok = await saveQuestion(form)
            if (!ok) return
            diagramUploader.resetUpload()
            nextIndex()
        } finally{
            diagramUploader.resetUpload()
        }
    }

    const handleDeleteQuestionClick = async () => {
        if (!currentQuestion) return
        setDeleting(true)
        try {
            const ok = await handleDeleteQuestion(currentQuestion.question_id ?? "")
            console.log("backend message from delete_question ", ok)
            if (!ok) {
                setError("Question already deleted.")
                return
            }
            //console.log("Deleted question with ID:", currentQuestion.question_id)
            diagramUploader.resetUpload()
            nextIndex()
        } catch (error) {
            console.error("Unable to delete question.", error)
            setError("Failed to delete question")
        } finally {
            setDeleting(false)
        }
    }

    const adminHeaderButtons = [
        { label:"Previous", onClick:previousIndex, disabled:currentIndex===0, className:`bg-primary border-transparent text-white ${buttonClass}` }, 
        { label:"Save", onClick:handleSaveQuestionClick, disabled:saving || !currentQuestion, className:`border-primary text-primary ${buttonClass}` }, 
        { label:"Preview", onClick:handleOpenPreview, disabled:preview || completedQuestions.length===0, className:`border-green-600 bg-white text-green-600 ${buttonClass}` }, 
        { label:"Next", onClick:nextIndex, disabled:currentIndex === questions.length-1,  className:`bg-primary border-transparent text-white ${buttonClass}` }
    ]

    return (
        <div>
            {error && <ErrorMessage error={pageError} onDismiss={dismissError} fillsPage={true}/> }

            {preview && (
                <Preview
                    questions={completedQuestions}
                    saving={uploading}
                    onConfirm={handleConfirmSave}
                    onDismiss={handleDismiss}
                />
            )}

            <AdminHeader
                title="Edit Questions"
                subtitle={questions.length !== 0 ?`Question ${currentIndex+1} of ${questions.length}` : ``}
                actions = {
                    <div className="grid grid-cols-4 gap-2">
                        {adminHeaderButtons.map((button) => (
                            <div key={button.label}>
                                <button
                                    type="button"
                                    onClick={button.onClick}
                                    disabled={button.disabled}
                                    className={button.className}
                                >
                                    {button.label}
                                </button>
                            </div>
                        ))}
                    </div>
                }
            />

            {/* Search: always visible, even when no questions match */}
            <div className="px-6 pt-20">
                <SearchBar 
                    search={search} 
                    searchChangeAction={handleSearchChange} 
                    handleSearchAction={onSearch} 
                    selectedParameters={['question_id', 'section', 'topic', 'subtopic', 'source']}
                />
            </div>
            

            {loading ? (
                <CircleLoadingAnimation />
            ) : (hasSearched && questions.length === 0) ? (
                <p>No more questions. Try different search parameters.</p>
            ) : form.section === "math" ? (
                <MathQuestionEditor
                    form={form}
                    fieldChangeAction={fieldChange}
                    mcFieldChangeAction={mcFieldChange}
                    mcChangeAll={mcChangeAll}
                    handleImageAction={handleImageUpload}
                    diagramUploader={diagramUploader}
                    onDeleteAction={handleDeleteQuestionClick}
                    deleting={deleting}
                />
            ) : (
                <ReadingQuestionEditor
                    form={form}
                    fieldChangeAction={fieldChange}
                    mcFieldChangeAction={mcFieldChange}
                    mcChangeAll={mcChangeAll}
                    handleImageAction={handleImageUpload}
                    diagramUploader={diagramUploader}
                    onDeleteAction={handleDeleteQuestionClick}
                    deleting={deleting}
                />
            )}
        </div>
    )
}

