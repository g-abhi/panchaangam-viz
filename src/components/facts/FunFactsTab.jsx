import SkyText from '@/components/SkyText';
import { FUN_FACTS } from '@/data/funFacts';
import FactDetails from './FactDetails';

export default function FunFactsTab({ ui, lang, ...detailProps }) {
    return (
        <div>
            <h2 className="text-base font-bold">{ui.funFactsTitle}</h2>
            <p className="mt-1 text-[13px] text-muted-foreground"><SkyText>{ui.funFactsSubtitle}</SkyText></p>
            <div className="mt-4 divide-y border-t">
                {FUN_FACTS[lang].map((fact) => (
                    <article key={fact.id} id={`fact-${fact.id}`} className="space-y-2 py-5">
                        <p className="field-label"><SkyText>{fact.badge}</SkyText></p>
                        <h3 className="text-[15px] font-bold leading-snug">{fact.title}</h3>
                        <p className="whitespace-pre-line pb-1 text-sm leading-relaxed text-foreground/85"><SkyText>{fact.body}</SkyText></p>
                        <FactDetails id={fact.id} lang={lang} ui={ui} {...detailProps} />
                    </article>
                ))}
            </div>
        </div>
    );
}
