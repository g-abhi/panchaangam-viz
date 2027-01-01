import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ChevronDown } from 'lucide-react';
import SkyText from '@/components/SkyText';
import { GLOSSARY } from '@/data/glossary';
import useSkyLinks, { SkyLinksContext } from '@/hooks/useSkyLinks';

const showEntry = (id) => document.getElementById(`term-${id}`)?.scrollIntoView({ block: 'center' });

/**
 * Every key term; a click on one shows or hides its meaning. `term` is the one that was asked for, which starts open.
 * `onBack` returns to the text that linked here.
 */
export default function GlossaryTab({ ui, lang, term, onBack }) {
    const { select, define } = useSkyLinks();
    const [open, setOpen] = useState(() => new Set([term]));
    const [openedFor, setOpenedFor] = useState(term);
    if (term !== openedFor) {
        setOpenedFor(term);
        setOpen(new Set([...open, term]));
    }
    useEffect(() => {
        if (term) showEntry(term);
    }, [term]);

    const toggle = (id) => {
        const next = new Set(open);
        if (!next.delete(id)) next.add(id);
        setOpen(next);
    };

    // A link to a term opens it, even if it is the last one asked for and has been closed since.
    const links = useMemo(() => ({
        select,
        define: (id) => {
            setOpen((current) => new Set([...current, id]));
            define(id);
            requestAnimationFrame(() => showEntry(id));
        },
    }), [select, define]);

    return (
        <SkyLinksContext.Provider value={links}>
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
                    <dl className="mt-1">
                        {terms.map(({ id, def, ...name }) => {
                            const isOpen = open.has(id);
                            return (
                                <div key={id} id={`term-${id}`} aria-current={id === term || undefined} className={`-mx-2 rounded px-2 ${id === term && isOpen ? 'bg-accent' : ''}`}>
                                    <dt>
                                        <button type="button" aria-expanded={isOpen} onClick={() => toggle(id)} className="flex w-full items-center justify-between gap-3 py-2 text-left text-[15px] font-semibold hover:text-primary">
                                            {name[lang]}
                                            <ChevronDown className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                                        </button>
                                    </dt>
                                    {isOpen && <dd className="pb-2.5 text-sm leading-relaxed text-foreground/85"><SkyText self={`TERM_${id}`}>{def[lang]}</SkyText></dd>}
                                </div>
                            );
                        })}
                    </dl>
                </section>
            ))}
        </SkyLinksContext.Provider>
    );
}
