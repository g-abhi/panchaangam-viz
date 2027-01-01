import { useEffect, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import Modal from '@/components/modals/Modal';
import { search, SUGGESTIONS } from '@/lib/search';

/** Finds a term, article or part of the 3D view. `onChoose` gets the `action` of an entry (see src/lib/search.js). */
export default function SearchModal({ ui, lang, onChoose, onClose }) {
    const [query, setQuery] = useState('');
    const [active, setActive] = useState(0);
    const inputRef = useRef(null);
    const listRef = useRef(null);
    const results = query.trim() ? search(query) : SUGGESTIONS;

    useEffect(() => {
        const frame = requestAnimationFrame(() => inputRef.current?.focus()); // after the modal has taken the focus
        return () => cancelAnimationFrame(frame);
    }, []);
    useEffect(() => {
        listRef.current?.children[active]?.scrollIntoView({ block: 'nearest' });
    }, [active]);

    const choose = ({ action }) => {
        onClose();
        onChoose(action);
    };
    const onKeyDown = (e) => {
        if (e.nativeEvent.isComposing || !results.length) return;
        if (e.key === 'Enter') choose(results[active]);
        else if (e.key === 'ArrowDown') setActive((active + 1) % results.length);
        else if (e.key === 'ArrowUp') setActive((active - 1 + results.length) % results.length);
        else return;
        e.preventDefault();
    };

    return (
        <Modal label={ui.search} onClose={onClose} className="mt-[6dvh] max-w-[460px] self-start !max-h-[80dvh]">
            <div className="flex shrink-0 items-center gap-2.5 border-b px-4">
                <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <input
                    ref={inputRef}
                    type="text"
                    role="combobox"
                    aria-expanded
                    aria-controls="search-results"
                    aria-activedescendant={results.length ? `search-result-${active}` : undefined}
                    aria-label={ui.search}
                    placeholder={ui.searchHint}
                    autoComplete="off"
                    spellCheck={false}
                    enterKeyHint="go"
                    value={query}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        setActive(0);
                    }}
                    onKeyDown={onKeyDown}
                    className="h-12 min-w-0 flex-1 bg-transparent text-base outline-none focus-visible:!ring-0 placeholder:text-muted-foreground"
                />
                <button type="button" onClick={onClose} aria-label={ui.close} title={ui.close} className="-mr-1 shrink-0 rounded p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground">
                    <X className="h-4 w-4" />
                </button>
            </div>
            <ul ref={listRef} id="search-results" role="listbox" aria-label={ui.search} className="panel-scroll min-h-0 overflow-y-auto p-2">
                {results.map((result, i) => (
                    <li
                        key={`${result.kind}-${result.title.en}`}
                        id={`search-result-${i}`}
                        role="option"
                        aria-selected={i === active}
                        onPointerMove={() => setActive(i)}
                        onClick={() => choose(result)}
                        className={`flex cursor-pointer items-baseline justify-between gap-4 rounded px-2.5 py-2 text-sm ${i === active ? 'bg-accent' : ''}`}
                    >
                        <span className="font-semibold">{result.title[lang]}</span>
                        <span className="field-label shrink-0">{ui.searchKinds[result.kind]}</span>
                    </li>
                ))}
            </ul>
            <p role="status" className={results.length ? 'sr-only' : 'px-5 pb-6 pt-3 text-sm text-muted-foreground'}>{results.length ? '' : ui.searchNone}</p>
        </Modal>
    );
}
