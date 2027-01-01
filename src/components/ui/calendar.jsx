import { createContext, useContext } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Select } from "@/components/ui/select"
import { setMonth, setYear } from "date-fns"
import { DayPicker, useNavigation } from "react-day-picker"

import { cn } from "@/lib/utils"

const CaptionContext = createContext(null)

/** Month and year menus with previous/next buttons. */
function Caption({ displayMonth }) {
    const { locale, fromYear, toYear } = useContext(CaptionContext)
    const { goToMonth, previousMonth, nextMonth } = useNavigation()
    const monthName = new Intl.DateTimeFormat(locale, { month: "long" })
    return (
        <div className="flex items-center justify-between gap-2 pb-2">
            <button type="button" className="icon-button h-8 w-8 disabled:opacity-40" disabled={!previousMonth} onClick={() => goToMonth(previousMonth)} aria-label="Previous month">
                <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="flex gap-1.5">
                <Select aria-label="Month" value={displayMonth.getMonth()} onChange={(e) => goToMonth(setMonth(displayMonth, Number(e.target.value)))}>
                    {Array.from({ length: 12 }, (_, i) => (
                        <option key={i} value={i}>{monthName.format(new Date(2000, i, 1))}</option>
                    ))}
                </Select>
                <Select aria-label="Year" value={displayMonth.getFullYear()} onChange={(e) => goToMonth(setYear(displayMonth, Number(e.target.value)))}>
                    {Array.from({ length: toYear - fromYear + 1 }, (_, i) => (
                        <option key={i} value={fromYear + i}>{fromYear + i}</option>
                    ))}
                </Select>
            </div>
            <button type="button" className="icon-button h-8 w-8 disabled:opacity-40" disabled={!nextMonth} onClick={() => goToMonth(nextMonth)} aria-label="Next month">
                <ChevronRight className="h-4 w-4" />
            </button>
        </div>
    )
}

// Must stay the same object: with a new component on each render, React would replace the buttons and
// menus several times a second while the clock runs, losing clicks and closing open menus.
const COMPONENTS = { Caption }

function Calendar({ className, locale = "en-US", fromYear, toYear, ...props }) {
    return (
        <CaptionContext.Provider value={{ locale, fromYear, toYear }}>
            <DayPicker
                showOutsideDays
                fromYear={fromYear}
                toYear={toYear}
                className={cn("p-3", className)}
                formatters={{
                    formatWeekdayName: (day) => new Intl.DateTimeFormat(locale, { weekday: "short" }).format(day),
                }}
                classNames={{
                    table: "w-full border-collapse",
                    head_cell: "h-8 w-9 text-xs font-normal text-muted-foreground",
                    cell: "p-0 text-center",
                    day: "h-9 w-9 rounded text-sm tabular-nums transition-colors hover:bg-accent",
                    day_selected: "!bg-primary !text-primary-foreground font-semibold",
                    day_today: "font-bold underline underline-offset-4",
                    day_outside: "text-muted-foreground opacity-50",
                    day_disabled: "opacity-30",
                }}
                components={COMPONENTS}
                {...props}
            />
        </CaptionContext.Provider>
    )
}

export { Calendar }
