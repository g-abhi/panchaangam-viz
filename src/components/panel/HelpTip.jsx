import { CircleHelp } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

/** A small "?" that explains a term. Opens on click or tap, so it also works without a mouse. */
export default function HelpTip({ label, children }) {
    return (
        <Popover>
            <PopoverTrigger asChild>
                <button
                    type="button"
                    aria-label={label}
                    title={label}
                    onClick={(e) => e.stopPropagation()}
                    className="tap-area -m-1 shrink-0 rounded p-1 text-muted-foreground transition-colors hover:text-primary"
                >
                    <CircleHelp className="h-3.5 w-3.5" />
                </button>
            </PopoverTrigger>
            <PopoverContent side="bottom" align="start" className="w-72 text-[13px] leading-relaxed" onClick={(e) => e.stopPropagation()}>
                {children}
            </PopoverContent>
        </Popover>
    );
}
