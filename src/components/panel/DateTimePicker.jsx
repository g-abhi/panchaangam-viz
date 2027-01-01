import { useState } from 'react';
import { CalendarDays, Clock, Sunrise } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select } from '@/components/ui/select';
import { formatTime, getLocalDate, getLocalTime, hour24, localTimeToJDs, toJD, zoneName } from '@/lib/time';

const ONE_MINUTE = 1 / 1440;
const pad = (number) => String(number).padStart(2, '0');

/** Two digits. While it has the focus it shows what is typed, and each valid value is used at once. */
function DigitsInput({ value, parse, onChange, ...props }) {
    const [draft, setDraft] = useState(null);
    return (
        <input
            inputMode="numeric"
            autoComplete="off"
            value={draft ?? value}
            onFocus={(e) => {
                setDraft(value);
                e.target.select();
            }}
            onBlur={() => setDraft(null)}
            onKeyDown={(e) => e.key === 'Enter' && e.target.blur()}
            onChange={(e) => {
                const text = e.target.value.replace(/\D/g, '').slice(0, 2);
                setDraft(text);
                const number = parse(text);
                if (number !== null) onChange(number);
            }}
            className="h-8 w-11 rounded border border-input bg-card text-center text-sm font-semibold tabular-nums"
            {...props}
        />
    );
}

function DateAndTime({ ui, lang, jd, timezone, sunriseJD, onPickDate, onPickTime, onDone }) {
    // react-day-picker works in the browser's zone; only the calendar fields of these dates matter.
    const toCalendarDate = ({ year, month, day }) => new Date(year, month - 1, day);
    const date = getLocalDate(jd, timezone);
    const { hour, minute } = getLocalTime(jd, timezone);
    const selected = toCalendarDate(date);
    const [wasPM, setWasPM] = useState(false); // when typing of the hour began
    const [isSkipped, setIsSkipped] = useState(false);

    const jdsOf = (day, h, m) => localTimeToJDs(day.year, day.month, day.day, h, m, timezone);
    const pick = (onPick, day, h, m) => {
        const { jds, skipped } = jdsOf(day, h, m);
        setIsSkipped(skipped);
        onPick(jds[0]);
    };
    const pickTime = (h, m) => pick(onPickTime, date, h, m);
    const { jds: sameTimes } = jdsOf(date, hour, minute);

    return (
        <>
            <Calendar
                mode="single"
                locale={lang === 'te' ? 'te-IN' : 'en-US'}
                fromYear={1800}
                toYear={2399}
                defaultMonth={selected}
                selected={selected}
                today={toCalendarDate(getLocalDate(toJD(Date.now()), timezone))}
                onSelect={(day) => day && pick(onPickDate, { year: day.getFullYear(), month: day.getMonth() + 1, day: day.getDate() }, hour, minute)}
            />
            <div className="space-y-2.5 border-t p-3">
                <div role="group" aria-label={ui.time} className="flex items-center gap-1.5">
                    <Clock className="mr-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <span className="contents" onFocus={() => setWasPM(hour >= 12)}>
                        <DigitsInput
                            aria-label={ui.hourField}
                            value={String(hour % 12 || 12)}
                            parse={(text) => hour24(text, wasPM)}
                            onChange={(h) => pickTime(h, minute)}
                        />
                    </span>
                    <span aria-hidden="true">:</span>
                    <DigitsInput
                        aria-label={ui.minute}
                        value={pad(minute)}
                        parse={(text) => (text !== '' && Number(text) < 60 ? Number(text) : null)}
                        onChange={(m) => pickTime(hour, m)}
                    />
                    <Select aria-label={ui.amOrPm} value={hour < 12 ? 'AM' : 'PM'} onChange={(e) => pickTime((hour % 12) + (e.target.value === 'PM' ? 12 : 0), minute)}>
                        <option>AM</option>
                        <option>PM</option>
                    </Select>
                    <span className="ml-auto text-right text-xs text-muted-foreground">{zoneName(jd, timezone)}</span>
                </div>
                {isSkipped && <p role="status" className="max-w-[17rem] text-xs text-muted-foreground">{ui.timeSkipped}</p>}
                {sameTimes.length > 1 && (
                    <div className="max-w-[17rem] text-xs text-muted-foreground">
                        {ui.timeRepeated}
                        <div className="mt-1.5 flex gap-1.5">
                            {sameTimes.map((time) => (
                                <button
                                    key={time}
                                    type="button"
                                    aria-pressed={Math.abs(time - jd) <= ONE_MINUTE}
                                    onClick={() => onPickTime(time)}
                                    className="rounded border border-input bg-card px-2 py-1 font-semibold text-foreground aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                                >
                                    {formatTime(time, timezone, { lang })} {zoneName(time, timezone)}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
                <div className="flex gap-1.5">
                    <button
                        type="button"
                        disabled={sunriseJD === null}
                        onClick={() => {
                            setIsSkipped(false);
                            onPickTime(sunriseJD);
                        }}
                        className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded border border-input bg-card px-2 text-[13px] font-semibold hover:bg-accent disabled:opacity-50"
                    >
                        <Sunrise className="h-4 w-4 text-solar" aria-hidden="true" />{ui.sunrise}
                    </button>
                    <button type="button" onClick={onDone} className="h-8 flex-1 rounded bg-primary px-2 text-[13px] font-semibold text-primary-foreground hover:bg-primary/90">
                        {ui.done}
                    </button>
                </div>
            </div>
        </>
    );
}

/** The calendar button, and the date and clock time it opens. Times are those of the chosen place. */
export default function DateTimePicker({ ui, ...props }) {
    const [open, setOpen] = useState(false);
    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <button type="button" className="icon-button" aria-label={ui.pickDate} title={ui.pickDate}>
                    <CalendarDays className="h-4 w-4" />
                </button>
            </PopoverTrigger>
            <PopoverContent
                className="panel-scroll max-h-[var(--radix-popover-content-available-height)] w-auto overflow-y-auto p-0"
                align="end"
                collisionPadding={8}
                onOpenAutoFocus={(e) => e.preventDefault()}
            >
                <DateAndTime ui={ui} {...props} onDone={() => setOpen(false)} />
            </PopoverContent>
        </Popover>
    );
}
