import { useState } from 'react';
import { X } from 'lucide-react';

const VIEWS = [
    { id: 'chakra', key: 'viewZodiac' },
    { id: 'solar', key: 'viewSolar' },
    { id: 'earth-moon', key: 'viewEarthMoon' },
];

const LEGEND = [
    { key: 'legendSun', swatch: 'bg-[#e3a857]' },
    { key: 'legendMoon', swatch: 'bg-[#86b9d6]' },
    { key: 'legendTithi', swatch: 'bg-[#facc15]/60' },
    { key: 'legendNodes', swatch: 'border-2 border-[#34d399] border-r-[#fb7185] border-b-[#fb7185] rounded-full' },
    { key: 'legendEclipse', swatch: 'bg-[#ef4444]/70' },
];

const buttonClass = (active) =>
    `whitespace-nowrap rounded px-2 py-1.5 sm:px-2.5 text-xs font-medium transition-colors ${active ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent hover:text-foreground'}`;

/** Ready-made camera views and the colour legend, at the bottom of the 3D view. */
export default function ViewBar({ ui, activeView, onView, onReset }) {
    const [showLegend, setShowLegend] = useState(false);
    return (
        <div className="absolute bottom-4 left-1/2 z-[250] flex w-max max-w-[calc(100%-1rem)] -translate-x-1/2 flex-col items-center gap-2">
            {showLegend && (
                <div className="w-[min(320px,100%)] animate-panel-enter rounded-lg border bg-card p-3 text-[13px]">
                    <div className="mb-2 flex items-center justify-between">
                        <h2 className="section-title">{ui.legend}</h2>
                        <button type="button" onClick={() => setShowLegend(false)} aria-label={ui.close} className="rounded p-1 text-muted-foreground hover:text-foreground">
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                    <ul className="space-y-1.5">
                        {LEGEND.map(({ key, swatch }) => (
                            <li key={key} className="flex items-start gap-2.5 leading-snug">
                                <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-sm ${swatch}`} />
                                {ui[key]}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
            <div className="no-scrollbar flex max-w-full items-center gap-0.5 overflow-x-auto rounded-lg border bg-card/95 p-1">
                {VIEWS.map(({ id, key }) => (
                    <button key={id} type="button" aria-pressed={activeView === id} onClick={() => onView(id)} className={buttonClass(activeView === id)}>
                        {ui[key]}
                    </button>
                ))}
                <button type="button" onClick={onReset} className={buttonClass(false)}>{ui.reset}</button>
                <span className="mx-1 h-4 w-px shrink-0 bg-border" />
                <button type="button" aria-expanded={showLegend} onClick={() => setShowLegend((v) => !v)} className={buttonClass(showLegend)}>
                    {ui.legend}
                </button>
            </div>
        </div>
    );
}
