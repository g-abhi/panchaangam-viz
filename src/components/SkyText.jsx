import { useMemo } from 'react';
import useSkyLinks, { SkyLinksContext } from '@/hooks/useSkyLinks';
import { linkNames } from '@/lib/skyNames';

/**
 * Text with links: every graha, Rashi, Nakshatra, star and constellation opens in the 3D view, and key terms (dotted
 * underline) open in the glossary. `self` and `home` are as in linkNames. Anything that is not a string is left as it is.
 */
export default function SkyText({ children, self, home }) {
    const { select, define } = useSkyLinks();
    const pieces = useMemo(() => (typeof children === 'string' ? linkNames(children, { self, home }) : null), [children, self, home]);
    if (!pieces) return children;
    return pieces.map((piece, i) => (typeof piece === 'string' ? piece : (
        <button
            key={i}
            type="button"
            onClick={() => (piece.term ? define(piece.term) : select(piece.target, piece.sky))}
            className={`link text-inherit hover:text-primary ${piece.term ? 'decoration-dotted' : ''}`}
        >
            {piece.text}
        </button>
    )));
}

/** For a modal or popover: its links call `onLeave` before they open something. */
export function SkyLinksLayer({ onLeave, children }) {
    const { select, define } = useSkyLinks();
    const value = useMemo(() => ({
        select: (...args) => {
            onLeave();
            select(...args);
        },
        define: (term) => {
            onLeave();
            define(term);
        },
    }), [select, define, onLeave]);
    return <SkyLinksContext.Provider value={value}>{children}</SkyLinksContext.Provider>;
}
