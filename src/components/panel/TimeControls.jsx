import { useState } from 'react';
import { CalendarDays, ChevronDown, MapPin, Pause, Play, RotateCcw } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Slider } from '@/components/ui/slider';
import { formatLocationName } from '@/data/locations';
import {
    REAL_TIME_SPEED, SPEED_UNITS, clampSpeed, isRealTime, sliderToSpeed, speedToSlider, splitSpeed,
} from '@/lib/speed';
import { getLocalDate, localMidnightToJD, toJD } from '@/lib/time';
import LocationSearch from './LocationSearch';

const unitDays = (id) => SPEED_UNITS.find((u) => u.id === id).days;

function SpeedControl({ ui, speed, onSpeedChange }) {
    // Text being typed; null means "show the current speed".
    const [draft, setDraft] = useState(null);
    const { value, unitId } = splitSpeed(speed);
    const [draftUnit, setDraftUnit] = useState(unitId);
    const unit = draft === null ? unitId : draftUnit;

    const handleText = (text) => {
        setDraft(text);
        const number = parseFloat(text);
        if (Number.isFinite(number)) onSpeedChange(clampSpeed(number * unitDays(unit)));
    };

    return (
        <div>
            <div className="flex items-center justify-between gap-2">
                <span className="field-label">{ui.speed}</span>
                <div className="flex items-center gap-1.5 text-[13px]">
                    <input
                        inputMode="decimal"
                        aria-label={ui.speed}
                        value={draft ?? value}
                        onFocus={() => { setDraftUnit(unitId); setDraft(String(value)); }}
                        onBlur={() => setDraft(null)}
                        onChange={(e) => handleText(e.target.value)}
                        className="h-7 w-14 rounded border border-input bg-card text-center font-semibold tabular-nums"
                    />
                    <span className="relative flex items-center">
                        <select
                            aria-label={ui.speed}
                            value={unit}
                            onChange={(e) => onSpeedChange(clampSpeed(value * unitDays(e.target.value)))}
                            className="h-7 cursor-pointer appearance-none rounded border border-input bg-card pl-2 pr-6 font-medium"
                        >
                            {[...SPEED_UNITS].reverse().map((u) => (
                                <option key={u.id} value={u.id}>{ui[u.label]}</option>
                            ))}
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-1.5 h-3.5 w-3.5 text-muted-foreground" />
                    </span>
                    <span className="text-muted-foreground">/ {ui.sec}</span>
                </div>
            </div>
            <Slider
                aria-label={ui.speed}
                value={[speedToSlider(speed)]}
                onValueChange={([v]) => onSpeedChange(sliderToSpeed(v))}
                min={-100}
                max={100}
                step={0.1}
                className="mt-2.5"
            />
            <div className="field-label mt-1.5 flex justify-between">
                <span>← {ui.reverse}</span>
                <button
                    type="button"
                    onClick={() => onSpeedChange(REAL_TIME_SPEED)}
                    className={isRealTime(speed) ? 'font-semibold text-foreground' : 'hover:text-foreground hover:underline'}
                >
                    {ui.realTime}
                </button>
                <span>{ui.forward} →</span>
            </div>
        </div>
    );
}

function DatePicker({ ui, lang, jd, timezone, onPick }) {
    const [open, setOpen] = useState(false);
    // react-day-picker works in the browser's zone; only the calendar fields of these dates matter.
    const toCalendarDate = ({ year, month, day }) => new Date(year, month - 1, day);
    const selected = toCalendarDate(getLocalDate(jd, timezone));
    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <button type="button" className="icon-button" aria-label={ui.pickDate} title={ui.pickDate}>
                    <CalendarDays className="h-4 w-4" />
                </button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end" onOpenAutoFocus={(e) => e.preventDefault()}>
                <Calendar
                    mode="single"
                    locale={lang === 'te' ? 'te-IN' : 'en-US'}
                    fromYear={1800}
                    toYear={2399}
                    defaultMonth={selected}
                    selected={selected}
                    today={toCalendarDate(getLocalDate(toJD(Date.now()), timezone))}
                    onSelect={(date) => {
                        if (!date) return;
                        onPick(localMidnightToJD(date.getFullYear(), date.getMonth() + 1, date.getDate(), timezone));
                        setOpen(false);
                    }}
                />
            </PopoverContent>
        </Popover>
    );
}

/** Date, place, and everything that moves the simulation through time. */
export default function TimeControls({ ui, lang, data, jd, location, onLocationChange, speed, onSpeedChange, paused, onPausedChange, isLive, onReturnToNow, onPickDate }) {
    const [isSearching, setIsSearching] = useState(false);
    const status = paused ? ui.paused : isLive ? ui.live : ui.simulated;

    return (
        <section className="space-y-4">
            <div>
                <p className="font-display text-[15px] font-bold leading-snug tabular-nums">{data.date}</p>
                <div className="mt-1 flex items-center justify-between gap-3 text-[13px]">
                    <span className="min-w-0 text-muted-foreground">{formatLocationName(location, lang)}</span>
                    <span className={`flex shrink-0 items-center gap-1.5 ${isLive ? 'text-live' : 'text-muted-foreground'}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${isLive ? 'bg-live' : 'bg-muted-foreground'}`} />
                        {status}
                    </span>
                </div>
            </div>

            <div className="flex gap-1.5">
                <button
                    type="button"
                    onClick={() => onPausedChange(!paused)}
                    className="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded bg-primary px-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                >
                    {paused ? <Play className="h-4 w-4 fill-current" /> : <Pause className="h-4 w-4 fill-current" />}
                    {paused ? ui.playLabel : ui.pauseLabel}
                </button>
                <DatePicker ui={ui} lang={lang} jd={jd} timezone={location.timezone} onPick={onPickDate} />
                <button type="button" className="icon-button" aria-expanded={isSearching} onClick={() => setIsSearching((v) => !v)} aria-label={ui.changePlace} title={ui.changePlace}>
                    <MapPin className="h-4 w-4" />
                </button>
                <button type="button" className="icon-button" onClick={onReturnToNow} aria-label={ui.returnToNow} title={ui.returnToNow}>
                    <RotateCcw className="h-4 w-4" />
                </button>
            </div>

            {isSearching && (
                <LocationSearch
                    ui={ui}
                    onSelect={(next) => {
                        onLocationChange(next);
                        setIsSearching(false);
                    }}
                />
            )}

            <SpeedControl ui={ui} speed={speed} onSpeedChange={onSpeedChange} />
        </section>
    );
}
