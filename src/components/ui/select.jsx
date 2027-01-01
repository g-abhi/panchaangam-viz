import { ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

/**
 * Native dropdown with its own arrow, so the space around the arrow is the same in every browser.
 * `wrapperClassName` sizes the control; `className` styles the select itself.
 */
export function Select({ className, wrapperClassName, children, ...props }) {
    return (
        <span className={cn("relative inline-flex items-center", wrapperClassName)}>
            <select
                className={cn("h-8 w-full cursor-pointer appearance-none rounded border border-input bg-card py-0 pl-2.5 pr-8 text-sm font-semibold leading-[30px]", className)}
                {...props}
            >
                {children}
            </select>
            <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-muted-foreground" />
        </span>
    )
}
