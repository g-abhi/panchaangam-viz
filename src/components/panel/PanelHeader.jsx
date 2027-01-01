import { BookOpen, Moon, Search, Sun, X } from 'lucide-react';
import LanguageToggle from './LanguageToggle';

const TABS = [
    { id: 'panchaangam', key: 'tabPanchanga' },
    { id: 'glance', key: 'tabGlance' },
    { id: 'funfacts', key: 'tabFunFacts' },
    { id: 'glossary', key: 'tabGlossary' },
];

export default function PanelHeader({ ui, lang, onLangChange, theme, onToggleTheme, onSearch, onOpenTour, onHide, activeTab, onTabChange }) {
    const themeLabel = theme === 'dark' ? ui.lightMode : ui.darkMode;
    return (
        <header className="shrink-0 border-b px-4 pt-4 sm:px-5 wide:pt-5">
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-2.5">
                <h1 className="text-xl font-bold leading-tight phone:text-base">{ui.title}</h1>
                <div className="flex items-center gap-1.5 phone:gap-1">
                    <LanguageToggle lang={lang} onChange={onLangChange} />
                    <button type="button" className="icon-button" onClick={onSearch} aria-label={ui.search} title={ui.search}>
                        <Search className="h-4 w-4" />
                    </button>
                    <button type="button" className="icon-button" onClick={onOpenTour} aria-label={ui.quickTour} title={ui.quickTour}>
                        <BookOpen className="h-4 w-4" />
                    </button>
                    <button type="button" className="icon-button" onClick={onToggleTheme} aria-label={themeLabel} title={themeLabel}>
                        {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                    </button>
                    <button type="button" className="icon-button" onClick={onHide} aria-label={ui.hidePanel} title={ui.hidePanel}>
                        <X className="h-4 w-4" />
                    </button>
                </div>
            </div>
            <p className="mt-1 text-[13px] italic text-muted-foreground">{ui.subtitle}</p>

            <div className="mt-3 flex flex-wrap gap-x-4 phone:gap-x-3" role="tablist">
                {TABS.map(({ id, key }) => (
                    <button
                        key={id}
                        type="button"
                        role="tab"
                        aria-selected={activeTab === id}
                        onClick={() => onTabChange(id)}
                        className={`-mb-px whitespace-nowrap border-b-2 pb-2 pt-1 text-sm transition-colors ${activeTab === id ? 'border-primary font-semibold text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
                    >
                        {ui[key]}
                    </button>
                ))}
            </div>
        </header>
    );
}
