import SkyText from '@/components/SkyText';
import GrahaLink from './GrahaLink';

/** Sanskrit verses in the reader's script, with their meaning and source. A verse with a `target` is headed by that graha's picture and name, which open it in the 3D view. */
export default function VerseQuote({ source, url, linkText = 'GRETIL', verses, lang, onSelect }) {
    return (
        <figure className="mt-4 space-y-4 border-l-2 border-primary/40 pl-3">
            {verses.map((verse) => (
                <blockquote key={verse.roman} className="space-y-1.5">
                    {verse.heading && <h4 className="section-title">{verse.heading[lang]}</h4>}
                    {verse.target && (
                        <GrahaLink target={verse.target} lang={lang} onSelect={onSelect} />
                    )}
                    <p lang={lang === 'te' ? 'sa-Telu' : 'sa'} className="whitespace-pre-line text-[15px] font-semibold leading-relaxed">
                        {lang === 'te' ? verse.telugu : verse.devanagari}
                    </p>
                    {lang !== 'te' && (
                        <p lang="sa-Latn" className="whitespace-pre-line text-xs italic leading-relaxed text-muted-foreground">{verse.roman}</p>
                    )}
                    <p className="text-[13px] leading-relaxed text-foreground/85"><SkyText self={verse.target}>{verse.meaning[lang]}</SkyText>{verse.number && <span className="text-muted-foreground"> ({verse.number})</span>}</p>
                </blockquote>
            ))}
            <figcaption className="field-label">
                <cite className="not-italic"><SkyText>{source[lang]}</SkyText></cite>
                {' · '}
                <a href={url} target="_blank" rel="noreferrer" className="link">{linkText}</a>
            </figcaption>
        </figure>
    );
}
