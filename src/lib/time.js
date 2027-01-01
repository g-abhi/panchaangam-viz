// Julian Day (UT) <-> civil time helpers. Everything here is independent of the browser's own
// time zone: the observer's IANA zone is always passed in explicitly.

const UNIX_EPOCH_JD = 2440587.5;
const MS_PER_DAY = 86400000;

export const toJD = (ms) => ms / MS_PER_DAY + UNIX_EPOCH_JD;
export const fromJD = (jd) => new Date(Math.round((jd - UNIX_EPOCH_JD) * MS_PER_DAY)); // a JD is exact to about 0.04 ms

// Intl formatters are expensive to construct and these run several times a second.
const formatterCache = new Map();
const getFormatter = (locale, options) => {
    const key = locale + JSON.stringify(options);
    let formatter = formatterCache.get(key);
    if (!formatter) {
        formatter = new Intl.DateTimeFormat(locale, options);
        formatterCache.set(key, formatter);
    }
    return formatter;
};

const LOCALES = { en: 'en-US', te: 'te-IN' };

/** Civil date fields of `jd` as seen in `timezone` (month is 1–12, weekday 0 = Sunday). */
export const getLocalDate = (jd, timezone) => {
    const parts = getFormatter('en-US', {
        timeZone: timezone,
        year: 'numeric',
        month: 'numeric',
        day: 'numeric',
    }).formatToParts(fromJD(jd));
    const get = (type) => parseInt(parts.find((p) => p.type === type).value, 10);
    const year = get('year');
    const month = get('month');
    const day = get('day');
    return {
        year,
        month,
        day,
        weekday: new Date(Date.UTC(year, month - 1, day)).getUTCDay(),
        key: `${year}-${month}-${day}`,
    };
};

/** UTC offset of `timezone` in milliseconds at the instant `utcMs`. */
const getOffsetMs = (utcMs, timezone) => {
    const parts = getFormatter('en-US', {
        timeZone: timezone,
        year: 'numeric', month: 'numeric', day: 'numeric',
        hour: 'numeric', minute: 'numeric', second: 'numeric',
        hourCycle: 'h23', // never "24:00", which would shift the result by a whole day
    }).formatToParts(new Date(utcMs));
    const get = (type) => parseInt(parts.find((p) => p.type === type).value, 10);
    const wallMs = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'));
    return wallMs - Math.floor(utcMs / 1000) * 1000;
};

/** Julian Day (UT) of 00:00 local time on the given civil date (month is 1–12). */
export const localMidnightToJD = (year, month, day, timezone) => {
    const wallMs = Date.UTC(year, month - 1, day);
    // Second pass corrects for a DST change between UTC midnight and local midnight.
    let utcMs = wallMs - getOffsetMs(wallMs, timezone);
    utcMs = wallMs - getOffsetMs(utcMs, timezone);
    return toJD(utcMs);
};

/** Clock time of `jd` in `timezone`: { hour: 0–23, minute }. */
export const getLocalTime = (jd, timezone) => {
    const parts = getFormatter('en-US', { timeZone: timezone, hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(fromJD(jd));
    const get = (type) => parseInt(parts.find((p) => p.type === type).value, 10);
    return { hour: get('hour'), minute: get('minute') };
};

/**
 * When a clock in `timezone` shows the given date and time (month is 1–12, hour 0–23), as { jds, skipped }. Where clocks are set back, a
 * time happens twice and both are given, the earlier first. Where they are set forward, some times never happen: then
 * `skipped` is true and the one instant given is as much later as the clocks moved, so 2:30 gives 3:30.
 */
export const localTimeToJDs = (year, month, day, hour, minute, timezone) => {
    const wallMs = Date.UTC(year, month - 1, day, hour, minute);
    const offsets = [wallMs - MS_PER_DAY, wallMs + MS_PER_DAY].map((ms) => getOffsetMs(ms, timezone));
    const instants = [...new Set(offsets.map((offset) => wallMs - offset))]
        .filter((ms) => ms + getOffsetMs(ms, timezone) === wallMs)
        .sort((a, b) => a - b);
    const skipped = instants.length === 0;
    return { jds: (skipped ? [wallMs - offsets[0]] : instants).map(toJD), skipped };
};

/**
 * The hour, 0–23, that someone means by typing `text`; null if it is none or not finished. 1 to 12 go with `isPM`; 13 to
 * 23 and 00 are 24-hour time.
 */
export const hour24 = (text, isPM) => {
    const hour = Number(text);
    if (text === '' || text === '0' || !(hour <= 23)) return null;
    return hour === 0 || hour > 12 ? hour : (hour % 12) + (isPM ? 12 : 0);
};

/** Short name of the zone at `jd`, such as "IST", "EST" or "GMT+9". */
export const zoneName = (jd, timezone) => (timezone === 'Asia/Kolkata' ? 'IST' : getFormatter('en-US', { timeZone: timezone, timeZoneName: 'short' })
    .formatToParts(fromJD(jd)).find((p) => p.type === 'timeZoneName').value);

/** Julian Day (UT) of the local midnight that starts the civil day containing `jd`. */
export const getLocalMidnightJD = (jd, timezone) => {
    const { year, month, day } = getLocalDate(jd, timezone);
    return localMidnightToJD(year, month, day, timezone);
};

/** The nearest whole minute, as almanacs print the times of events. */
export const roundToMinute = (jd) => toJD(Math.round(fromJD(jd) / 60000) * 60000);

/**
 * The time of an event, to the nearest minute, in the observer's zone. With `refJD`, a later civil date is marked with the number
 * of days it lies ahead, e.g. "01:12 AM (+1)".
 */
export const formatTime = (jd, timezone, { lang = 'en', refJD = null } = {}) => {
    const rounded = roundToMinute(jd);
    const text = getFormatter(LOCALES[lang] ?? LOCALES.en, {
        timeZone: timezone,
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
    }).format(fromJD(rounded));
    if (refJD === null) return text;
    const a = getLocalDate(refJD, timezone);
    const b = getLocalDate(rounded, timezone);
    const days = Math.round(
        (Date.UTC(b.year, b.month - 1, b.day) - Date.UTC(a.year, a.month - 1, a.day)) / MS_PER_DAY
    );
    return days === 0 ? text : `${text} (${days > 0 ? '+' : '−'}${Math.abs(days)})`;
};

/** Full date and time with the zone abbreviation. */
export const formatDateTime = (jd, timezone, lang = 'en') => {
    // American dates would name this zone "GMT+5:30".
    const isIndianTime = lang === 'en' && timezone === 'Asia/Kolkata';
    const text = getFormatter(LOCALES[lang], {
        timeZone: timezone,
        weekday: 'short',
        day: lang === 'en' ? 'numeric' : '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
        ...(!isIndianTime && { timeZoneName: 'short' }),
    }).format(fromJD(jd));
    return isIndianTime ? `${text} IST` : text;
};
