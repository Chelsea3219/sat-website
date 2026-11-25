"use client"


import { forwardRef} from "react";
import 'katex/dist/katex.min.css'
import { renderLatex, ensureDelimiters } from "@/utils/formatting/latexHelpers"



type LaTexInputProps = {
    value: string
    isEquation?: boolean 
    onChangeAction: (value: string) => void
    onKeyDownAction?: (e: React.KeyboardEvent<HTMLTextAreaElement | HTMLInputElement | HTMLSelectElement>) => void  // ← widen the type
    className?: string
}

const LatexInput = forwardRef<HTMLTextAreaElement, LaTexInputProps>(({ value, isEquation = false, onChangeAction, onKeyDownAction, className}, ref) => {
        
    const source = isEquation ? ensureDelimiters(value) : value 
    const rendered = renderLatex(source) || "&nbsp;"

    return (
        <div className={`flex gap-4 w-full ${className ?? ""}`}>

            <textarea
                ref={ref}
                className="flex-1 border rounded p-2"
                rows={2}
                value={value}
                onChange={e => onChangeAction(e.target.value)}
                placeholder="Type text or LaTeX e.g. $x^2 + y^2$"
                onKeyDown={onKeyDownAction}
            />

            <div
                className="flex-1 min-w-0 overflow-x-auto border rounded p-2 bg-gray-50"
                dangerouslySetInnerHTML={{ __html: rendered }}
            />

        </div>
    )
})

LatexInput.displayName = "LatexInput"  // ← needed for forwardRef components

export default LatexInput