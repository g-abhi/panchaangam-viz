import { useEffect, useState } from 'react';
import { Check, Link2 } from 'lucide-react';
import { Popover, PopoverAnchor, PopoverContent } from '@/components/ui/popover';

const SHOWN_MS = 6000;

/** Copies the link that `getLink` makes, and says what the link gives away. */
export default function CopyLinkButton({ ui, getLink }) {
    const [result, setResult] = useState(null); // { link, copied }

    useEffect(() => {
        if (!result?.copied) return;
        const timer = setTimeout(() => setResult(null), SHOWN_MS);
        return () => clearTimeout(timer);
    }, [result]);

    const copy = async () => {
        const link = getLink();
        try {
            await navigator.clipboard.writeText(link);
            setResult({ link, copied: true });
        } catch {
            setResult({ link, copied: false }); // no permission, or not a secure page
        }
    };

    return (
        <Popover open={result !== null} onOpenChange={(open) => !open && setResult(null)}>
            <PopoverAnchor asChild>
                <button type="button" className="icon-button" onClick={copy} aria-label={ui.copyLink} title={ui.copyLink}>
                    {result?.copied ? <Check className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
                </button>
            </PopoverAnchor>
            <PopoverContent align="end" collisionPadding={8} className="w-64 p-3 text-[13px] leading-relaxed" onOpenAutoFocus={(e) => e.preventDefault()}>
                <p role="status">
                    <strong>{result?.copied ? ui.linkCopied : ui.linkNotCopied}</strong> {ui.linkHolds}
                </p>
                {result && !result.copied && (
                    <input readOnly aria-label={ui.copyLink} value={result.link} onFocus={(e) => e.target.select()} className="mt-2 h-8 w-full rounded border border-input bg-card px-2 text-xs" />
                )}
            </PopoverContent>
        </Popover>
    );
}
