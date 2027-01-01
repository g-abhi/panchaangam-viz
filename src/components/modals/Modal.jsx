import { useEffect, useRef } from 'react';
import { SkyLinksLayer } from '@/components/SkyText';

const FOCUSABLE = 'button:not([disabled]), a[href], input, select, iframe, [tabindex]:not([tabindex="-1"])';

/** Backdrop, Escape to close, and keyboard focus kept inside until it closes. */
export default function Modal({ label, onClose, className = '', children }) {
    const boxRef = useRef(null);
    const onCloseRef = useRef(onClose);
    useEffect(() => {
        onCloseRef.current = onClose;
    });

    useEffect(() => {
        const previouslyFocused = document.activeElement;
        boxRef.current?.focus();
        const onKeyDown = (e) => {
            if (e.key === 'Escape') {
                e.stopImmediatePropagation(); // only the topmost layer closes
                onCloseRef.current();
            } else if (e.key === 'Tab') {
                const items = [...boxRef.current.querySelectorAll(FOCUSABLE)];
                if (items.length === 0) return;
                const edge = e.shiftKey ? items[0] : items.at(-1);
                if (document.activeElement === edge || !boxRef.current.contains(document.activeElement)) {
                    e.preventDefault();
                    (e.shiftKey ? items.at(-1) : items[0]).focus();
                }
            }
        };
        window.addEventListener('keydown', onKeyDown, true);
        return () => {
            window.removeEventListener('keydown', onKeyDown, true);
            previouslyFocused?.focus?.();
        };
    }, []);

    return (
        <div
            className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/75 p-3 sm:p-5"
            onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
        >
            <div
                ref={boxRef}
                tabIndex={-1}
                role="dialog"
                aria-modal="true"
                aria-label={label}
                className={`flex max-h-[94dvh] w-full animate-panel-enter flex-col overflow-hidden rounded-lg border bg-card text-card-foreground shadow-xl outline-none ${className}`}
            >
                <SkyLinksLayer onLeave={onClose}>{children}</SkyLinksLayer>
            </div>
        </div>
    );
}
