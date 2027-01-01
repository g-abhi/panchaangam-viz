// Shared pieces of the two explainer animations: a black canvas stage above paper controls.
import SkyText from '@/components/SkyText';
import { Pause, Play, RotateCcw, X } from 'lucide-react';

const StageButton = ({ label, onClick, children }) => (
    <button
        type="button"
        onClick={onClick}
        aria-label={label}
        title={label}
        className="flex h-9 w-9 items-center justify-center rounded border border-input bg-card text-foreground transition-colors hover:bg-accent"
    >
        {children}
    </button>
);

export function Stage({ canvasRef, badges, playing, onTogglePlay, onRestart, onClose, ui }) {
    return (
        <div className="scene relative h-[250px] w-full shrink-0 bg-black sm:h-[340px]">
            <canvas ref={canvasRef} className="block h-full w-full" />
            <div className="pointer-events-none absolute left-3 top-3 flex max-w-[calc(100%-9.5rem)] flex-wrap gap-1.5 text-xs">
                {badges.filter(Boolean).map((badge) => (
                    <span key={badge} className="rounded border bg-card px-2 py-1 tabular-nums">{badge}</span>
                ))}
            </div>
            <div className="absolute right-3 top-3 flex gap-1.5">
                <StageButton label={playing ? ui.pauseLabel : ui.playLabel} onClick={onTogglePlay}>
                    {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                </StageButton>
                <StageButton label={ui.restart} onClick={onRestart}><RotateCcw className="h-4 w-4" /></StageButton>
                <StageButton label={ui.close} onClick={onClose}><X className="h-4 w-4" /></StageButton>
            </div>
        </div>
    );
}

export const Stats = ({ items }) => (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {items.map(({ label, value, tone = '' }, i) => (
            <div key={i}>
                <dt className="field-label"><SkyText>{label}</SkyText></dt>
                <dd className={`mt-0.5 whitespace-pre-line text-sm font-semibold tabular-nums ${tone}`}><SkyText>{value}</SkyText></dd>
            </div>
        ))}
    </dl>
);

export const SpeedRange = ({ id, label, value, onChange }) => (
    <div>
        <div className="flex items-center justify-between">
            <label htmlFor={id} className="field-label">{label}</label>
            <span className="text-[13px] font-semibold tabular-nums">{Number(value.toFixed(2))}×</span>
        </div>
        <input
            id={id}
            type="range"
            min={0.1}
            max={3}
            step={0.05}
            value={value}
            onChange={(e) => onChange(parseFloat(e.target.value))}
            className="mt-2 w-full cursor-pointer accent-primary"
        />
    </div>
);

export const Segmented = ({ options, value, onChange }) => (
    <div className="flex gap-1 rounded border border-input bg-background p-1">
        {options.map((option) => (
            <button
                key={option.id}
                type="button"
                aria-pressed={value === option.id}
                onClick={() => onChange(option.id)}
                className={`flex-1 rounded px-2 py-1.5 text-xs font-semibold transition-colors ${value === option.id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent hover:text-foreground'}`}
            >
                {option.label}
            </button>
        ))}
    </div>
);
