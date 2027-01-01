import { useEffect, useRef } from 'react';
import { ArrowLeft } from 'lucide-react';
import SkyText from '@/components/SkyText';
import { GLOSSARY } from '@/data/glossary';
import useSkyLinks from '@/hooks/useSkyLinks';

/** Every key term with its meaning. `term` is the one that was asked for. `onBack` returns to the text that linked here. */
export default function GlossaryTab({ ui, lang, term, onBack }) {
    const { define } = useSkyLinks();
    const termRef = useRef(null);
    useEffect(() => {
        termRef.current?.scrollIntoView({ block: 'center' });
    }, [term]);

    return (
        <div>
            {onBack && (
                <button type="button" onClick={onBack} className="sticky top-0 z-10 mb-3 flex items-center gap-1.5 rounded border border-input bg-card px-3 py-1.5 text-[13px] font-semibold hover:bg-accent">
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />{ui.glossaryBack}
                </button>
            )}
            <h2 className="text-base font-bold">{ui.glossaryTitle}</h2>
            <p className="mt-1 text-[13px] text-muted-foreground">{ui.glossarySubtitle}</p>
            {ui.glossaryReading && <p className="mt-2 text-[13px] leading-relaxed text-foreground/85">{ui.glossaryReading}</p>}
            {GLOSSARY.map(({ title, terms }) => (
                <section key={title.en} className="mt-5 border-t pt-4">
                    <h3 className="section-title">{title[lang]}</h3>
                    <dl className="mt-2 space-y-1">
                        {terms.map(({ id, def, ...name }) => (
                            <div key={id} ref={id === term ? termRef : undefined} aria-current={id === term || undefined} className={`-mx-2 rounded px-2 py-1.5 ${id === term ? 'bg-accent' : ''}`}>
                                <dt className="text-[15px] font-semibold">
                                    <button type="button" onClick={() => define(id)} className="text-left hover:text-primary">{name[lang]}</button>
                                </dt>
                                <dd className="mt-0.5 text-sm leading-relaxed text-foreground/85"><SkyText self={`TERM_${id}`}>{def[lang]}</SkyText></dd>
                            </div>
                        ))}
                    </dl>
                </section>
            ))}
        </div>
    );
}
