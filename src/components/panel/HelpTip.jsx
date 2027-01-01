import { useCallback, useState } from 'react';
import { CircleHelp } from 'lucide-react';
import SkyText, { SkyLinksLayer } from '@/components/SkyText';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

/** A small "?" that explains a term, given as a string. Opens on click or tap, so it also works without a mouse. */
export default function HelpTip({ label, children }) {
    const [open, setOpen] = useState(false);
    const close = useCallback(() => setOpen(false), []);
    return (
        <Popover open={open} onOpenChange={setOpen}>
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
                <SkyLinksLayer onLeave={close}><SkyText>{children}</SkyText></SkyLinksLayer>
            </PopoverContent>
        </Popover>
    );
}
