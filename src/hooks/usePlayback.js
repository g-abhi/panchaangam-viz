import { useCallback, useEffect, useRef, useState } from 'react';

const SECONDS_PER_CYCLE = 14; // at 1× speed

/**
 * A 0 → `maxDays` timeline for the explainer animations. Stops at the end; Space toggles play.
 */
export default function usePlayback(maxDays) {
    const [playing, setPlaying] = useState(true);
    const [speed, setSpeed] = useState(0.5);
    const [days, setDays] = useState(0);
    const daysRef = useRef(0);

    const seek = useCallback((value) => {
        daysRef.current = value;
        setDays(value);
    }, []);

    useEffect(() => {
        if (!playing) return undefined;
        let previous = null;
        let frame = requestAnimationFrame(function tick(now) {
            const dt = previous === null ? 0 : Math.min((now - previous) / 1000, 0.08);
            previous = now;
            const next = Math.min(maxDays, daysRef.current + dt * (maxDays / SECONDS_PER_CYCLE) * speed);
            daysRef.current = next;
            setDays(next);
            if (next >= maxDays) setPlaying(false);
            else frame = requestAnimationFrame(tick);
        });
        return () => cancelAnimationFrame(frame);
    }, [playing, speed, maxDays]);

    const toggle = useCallback(() => {
        if (!playing && daysRef.current >= maxDays) seek(0);
        setPlaying(!playing);
    }, [playing, maxDays, seek]);

    const restart = useCallback(() => {
        seek(0);
        setPlaying(true);
    }, [seek]);

    const jumpTo = useCallback((value) => {
        setPlaying(false);
        seek(value);
    }, [seek]);

    useEffect(() => {
        const onKeyDown = (e) => {
            // Focused controls keep their own Space behaviour.
            if (e.code !== 'Space' || /^(BUTTON|SELECT|INPUT)$/.test(e.target.tagName)) return;
            e.preventDefault();
            toggle();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [toggle]);

    return { days, playing, speed, setSpeed, toggle, restart, jumpTo };
}
