import { useMemo } from 'react';
import useSkyLinks, { SkyLinksContext } from '@/hooks/useSkyLinks';
import { linkNames } from '@/lib/skyNames';

/** Text in which every graha, Rasi, Nakshatra, star and constellation can be clicked. `self` and `home` are as in linkNames. */
export default function SkyText({ children, self, home }) {
    const { select } = useSkyLinks();
    const pieces = useMemo(() => linkNames(children, { self, home }), [children, self, home]);
    return pieces.map((piece, i) => (typeof piece === 'string' ? piece : (
        <button key={i} type="button" onClick={() => select(piece.target, piece.sky)} className="link text-inherit hover:text-primary">{piece.text}</button>
    )));
}

/** For a modal or popover: its links call `onLeave` before they select something. */
export function SkyLinksLayer({ onLeave, children }) {
    const { select } = useSkyLinks();
    const value = useMemo(() => ({
        select: (...args) => {
            onLeave();
            select(...args);
        },
    }), [select, onLeave]);
    return <SkyLinksContext.Provider value={value}>{children}</SkyLinksContext.Provider>;
}
