import { GRAHA_INFO } from '@/data/astrologyData';
import GrahaPicture from './GrahaPicture';

/** Sanskrit verses in the reader's script, with their meaning and source. A verse with a `target` is headed by that graha's picture and name, which open it in the 3D view. */
export default function VerseQuote({ source, url, linkText = 'GRETIL', verses, lang, onSelect }) {
    return (
        <figure className="mt-4 space-y-4 border-l-2 border-primary/40 pl-3">
            {verses.map((verse) => (
                <blockquote key={verse.roman} className="space-y-1.5">
                    {verse.heading && <h4 className="section-title">{verse.heading[lang]}</h4>}
                    {verse.target && (
                        <button type="button" onClick={() => onSelect(verse.target)} className="flex items-center gap-3 pt-1">
                            <GrahaPicture target={verse.target} />
                            <span className="link text-sm">{GRAHA_INFO[verse.target].name[lang]}</span>
                        </button>
                    )}
                    <p lang={lang === 'te' ? 'sa-Telu' : 'sa'} className="whitespace-pre-line text-[15px] font-semibold leading-relaxed">
                        {lang === 'te' ? verse.telugu : verse.devanagari}
                    </p>
                    {lang !== 'te' && (
                        <p lang="sa-Latn" className="whitespace-pre-line text-xs italic leading-relaxed text-muted-foreground">{verse.roman}</p>
                    )}
                    <p className="text-[13px] leading-relaxed text-foreground/85">{verse.meaning[lang]}{verse.number && <span className="text-muted-foreground"> ({verse.number})</span>}</p>
                </blockquote>
            ))}
            <figcaption className="field-label">
                <cite className="not-italic">{source[lang]}</cite>
                {' · '}
                <a href={url} target="_blank" rel="noreferrer" className="link">{linkText}</a>
            </figcaption>
        </figure>
    );
}
