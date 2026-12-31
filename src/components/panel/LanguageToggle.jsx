const LANGUAGES = [
    { id: 'en', label: 'EN', name: 'English' },
    { id: 'te', label: 'తె', name: 'తెలుగు' },
];

export default function LanguageToggle({ lang, onChange }) {
    return (
        <div className="flex h-9 items-center rounded border border-input bg-card p-0.5">
            {LANGUAGES.map(({ id, label, name }) => (
                <button
                    key={id}
                    type="button"
                    lang={id}
                    title={name}
                    aria-label={name}
                    aria-pressed={lang === id}
                    onClick={() => onChange(id)}
                    className={`h-full rounded-sm px-2.5 text-[13px] font-semibold transition-colors ${lang === id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                >
                    {label}
                </button>
            ))}
        </div>
    );
}
