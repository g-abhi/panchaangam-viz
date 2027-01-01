import { useEffect, useRef } from 'react';
import { buildUrl, readUrlState } from '@/lib/viewState';

/** Mirror `state` into the address bar, and call `onNavigate` on Back/Forward. */
export default function useUrlSync(state, onNavigate) {
    const { focus, sky, view, tab, term, tutorial, lang, moment, camera } = state;
    const mountedRef = useRef(false);

    useEffect(() => {
        const next = buildUrl(window.location, { focus, sky, view, tab, term, tutorial, lang, moment, camera });
        const { pathname, search, hash } = window.location;
        if (next !== `${pathname}${search}${hash}`) {
            const method = mountedRef.current ? 'pushState' : 'replaceState';
            window.history[method](null, '', next);
        }
        mountedRef.current = true;
    }, [focus, sky, view, tab, term, tutorial, lang, moment, camera]);

    const onNavigateRef = useRef(onNavigate);
    useEffect(() => {
        onNavigateRef.current = onNavigate;
    });
    useEffect(() => {
        const handle = () => onNavigateRef.current(readUrlState(window.location));
        window.addEventListener('popstate', handle);
        window.addEventListener('hashchange', handle);
        return () => {
            window.removeEventListener('popstate', handle);
            window.removeEventListener('hashchange', handle);
        };
    }, []);
}
