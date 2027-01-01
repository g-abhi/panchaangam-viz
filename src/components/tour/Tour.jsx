import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react';
import Modal from '@/components/modals/Modal';
import LanguageToggle from '@/components/panel/LanguageToggle';
import { Button } from '@/components/ui/button';
import TourArt from './TourArt';
import { TOUR_STEPS } from './tourSteps';

const PAGE_SECONDS = 16;
const LAST = TOUR_STEPS.length - 1;

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Story-style introduction. Pages advance on their own until the reader does anything
 * (hover, press, or navigate); the last page always waits.
 */
export default function Tour({ ui, lang, onLangChange, onClose }) {
    const [index, setIndex] = useState(0);
    const [autoPlay, setAutoPlay] = useState(() => !prefersReducedMotion());
    const [progress, setProgress] = useState(0);
    const isHeldRef = useRef(false);

    const step = TOUR_STEPS[index];
    const copy = step[lang];
    const isLast = index === LAST;

    const goTo = useCallback((next) => {
        setProgress(0);
        setIndex(Math.max(0, Math.min(LAST, next)));
    }, []);
    const goManually = useCallback((next) => {
        setAutoPlay(false); // the reader sets the pace from here
        goTo(next);
    }, [goTo]);

    useEffect(() => {
        if (!autoPlay || index === LAST) return undefined;
        const duration = (TOUR_STEPS[index].seconds ?? PAGE_SECONDS) * 1000;
        let elapsed = 0;
        let previous = performance.now();
        const timer = setInterval(() => {
            const now = performance.now();
            if (!isHeldRef.current) elapsed += now - previous;
            previous = now;
            if (elapsed >= duration) goTo(index + 1);
            else setProgress(elapsed / duration);
        }, 100);
        return () => clearInterval(timer);
    }, [autoPlay, index, goTo]);

    useEffect(() => {
        const onKeyDown = (e) => {
            if (e.key === 'ArrowRight') goManually(index + 1);
            else if (e.key === 'ArrowLeft') goManually(index - 1);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [index, goManually]);

    const hold = (held) => () => { isHeldRef.current = held; };
    const fill = (i) => (i < index || (i === index && (isLast || !autoPlay)) ? 1 : i === index ? progress : 0);

    return (
        <Modal label={ui.quickTour} onClose={onClose} className="max-w-[460px]">
            <div className="flex min-h-0 flex-col" onPointerEnter={hold(true)} onPointerLeave={hold(false)} onFocus={hold(false)}>
                <div className="flex shrink-0 gap-1.5 px-4 pt-3">
                    {TOUR_STEPS.map(({ id, [lang]: { title } }, i) => (
                        <button key={id} type="button" onClick={() => goManually(i)} aria-label={`${i + 1}. ${title}`} aria-current={i === index ? 'step' : undefined} className="flex-1 py-1.5">
                            <span className="block h-1 overflow-hidden rounded-full bg-secondary">
                                <span className="block h-full bg-primary" style={{ width: `${fill(i) * 100}%` }} />
                            </span>
                        </button>
                    ))}
                </div>

                <div className="flex shrink-0 items-center justify-between gap-2 px-4 py-2">
                    <span className="field-label tabular-nums">{ui.quickTour} · {index + 1}/{TOUR_STEPS.length}</span>
                    <div className="flex items-center gap-1.5">
                        <LanguageToggle lang={lang} onChange={onLangChange} />
                        {!isLast && (
                            <button type="button" className="icon-button" onClick={() => { setProgress(0); setAutoPlay(!autoPlay); }} aria-label={autoPlay ? ui.pauseLabel : ui.playLabel} title={autoPlay ? ui.pauseLabel : ui.playLabel}>
                                {autoPlay ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                            </button>
                        )}
                        <button type="button" className="icon-button" onClick={onClose} aria-label={ui.close} title={ui.close}>
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                </div>

                <div className="h-[150px] shrink-0 border-y bg-black sm:h-[190px] [@media(max-height:500px)]:h-[120px]" aria-hidden="true">
                    <TourArt id={step.id} ui={ui} lang={lang} />
                </div>

                <div className="panel-scroll min-h-0 overflow-y-auto px-5 py-4 sm:min-h-[300px]" aria-live="polite">
                    <h2 className="text-lg font-bold leading-snug">{copy.title}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-foreground/85">{copy.body}</p>
                    <ul className="mt-3 space-y-2.5">
                        {copy.points.map(([action, detail]) => (
                            <li key={action} className="border-l-2 border-primary/50 pl-3 text-sm leading-relaxed">
                                <span className="font-semibold">{action}</span>
                                <span className="block text-[13px] text-muted-foreground">{detail}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="flex shrink-0 items-center justify-between gap-3 border-t px-5 py-3">
                    {index === 0 ? (
                        <Button variant="ghost" onClick={onClose}>{ui.skip}</Button>
                    ) : (
                        <Button variant="ghost" onClick={() => goManually(index - 1)}><ChevronLeft className="mr-1 h-4 w-4" />{ui.back}</Button>
                    )}
                    {isLast ? (
                        <Button onClick={onClose}>{ui.startExploring}</Button>
                    ) : (
                        <Button onClick={() => goManually(index + 1)}>{ui.next}<ChevronRight className="ml-1 h-4 w-4" /></Button>
                    )}
                </div>
            </div>
        </Modal>
    );
}
