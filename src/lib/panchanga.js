// The calendar itself: turns an instant and a place into Panchanga values.
// No React or three.js here, so it can be unit-tested and reused.

import { rashiName } from './names.js';
import {
    NAKSHATRAS, TITHIS, YOGAS, KARANAS, VARAS, MASAS, SAMVATSARAS,
} from '../data/calendarNames.js';
import { PLANET_DATA } from '../data/planets.js';
import { UI_STRINGS } from '../data/uiStrings.js';
import { norm } from './angles.js';
import {
    swe, siderealFlags, sunLongitude, findNewMoon, findTransit, findUgadi,
} from './ephemeris.js';
import { detectEclipse, nextRiseOrSet, siderealAscendant } from './eclipses.js';
import { formatDateTime, formatTime, fromJD, getLocalDate, getLocalMidnightJD, roundToMinute } from './time.js';

const NAKSHATRA_SPAN = 360 / 27;
const PADA_SPAN = 360 / 108;

/** Karana index (into KARANAS) for an elongation in degrees. */
export const karanaIndex = (elong) => {
    const half = Math.floor(elong / 6); // 0–59 half-tithis
    if (half === 0) return 10;          // Kimstughna
    if (half >= 57) return 7 + (half - 57); // Shakuni, Chatushpada, Naga
    return (half - 1) % 7;              // Bava … Vishti, repeating
};

/** Amanta and Purnimanta month for the instant `jd`. */
export const lunarMonth = (jd, elong) => {
    const startRasi = Math.floor(sunLongitude(findNewMoon(jd, -1)) / 30);
    const endRasi = Math.floor(sunLongitude(findNewMoon(jd, 1)) / 30);
    // No Sankranti within the month: it is intercalary and shares the next month's name.
    if (startRasi === endRasi) {
        const month = (endRasi + 1) % 12;
        return { isAdhika: true, amanta: month, purnimanta: month };
    }
    return {
        isAdhika: false,
        amanta: endRasi,
        // In Krishna Paksha the Purnimanta reckoning is already in the next month.
        purnimanta: elong >= 180 ? (endRasi + 1) % 12 : endRasi,
    };
};

/** Index into SAMVATSARAS; the year turns over at Ugadi. */
export const samvatsaraIndex = (jd) => {
    const year = fromJD(jd).getUTCFullYear();
    const lunarYear = jd >= findUgadi(year) ? year : year - 1;
    return norm60(lunarYear - 1987); // 1987–88 was Prabhava
};
const norm60 = (n) => ((n % 60) + 60) % 60;

/** Sun and Moon rise/set for the observer's civil day. */
const riseAndSet = (dayStartJD, location, lang) => {
    const geopos = [location.lon, location.lat, location.alt || 0];
    const event = (body, kind) => {
        const jd = nextRiseOrSet(swe, dayStartJD, body, kind, geopos);
        return jd ? formatTime(jd, location.timezone, { lang, refJD: dayStartJD + 0.5 }) : '—';
    };
    const sunriseJD = nextRiseOrSet(swe, dayStartJD, swe.SE_SUN, swe.SE_CALC_RISE, geopos);
    return {
        sunriseJD: sunriseJD && sunriseJD < dayStartJD + 1 ? roundToMinute(sunriseJD) : null, // near the poles the next one can be months away
        sunrise: event(swe.SE_SUN, swe.SE_CALC_RISE),
        sunset: event(swe.SE_SUN, swe.SE_CALC_SET),
        moonrise: event(swe.SE_MOON, swe.SE_CALC_RISE),
        moonset: event(swe.SE_MOON, swe.SE_CALC_SET),
    };
};

/**
 * Everything the panel shows for one instant.
 *
 * @param {number} jd - Julian Day (UT)
 * @param {object} location - { lat, lon, alt, timezone }
 * @param {'en'|'te'} lang
 * @param {object} dayCache - Plain object owned by the caller; holds the once-per-day results.
 */
export const computePanchanga = (jd, location, lang = 'en', dayCache = {}) => {
    const ui = UI_STRINGS[lang];
    const { timezone } = location;
    const flags = siderealFlags();
    const until = (target, type) => formatTime(findTransit(jd, target, type), timezone, { lang, refJD: jd });

    const grahaLongs = {
        SUN: norm(swe.calc_ut(jd, swe.SE_SUN, flags)[0]),
        MOON: norm(swe.calc_ut(jd, swe.SE_MOON, flags)[0]),
        RAHU: norm(swe.calc_ut(jd, swe.SE_MEAN_NODE, flags)[0]),
    };
    grahaLongs.KETU = norm(grahaLongs.RAHU + 180);
    for (const { id } of PLANET_DATA) {
        grahaLongs[`PLANET_${id}`] = norm(swe.calc_ut(jd, id, flags)[0]);
    }

    // In AU: the Sun and Moon from Earth, the planets from the Sun.
    const distances = {
        SUN: swe.calc_ut(jd, swe.SE_SUN, flags)[2],
        MOON: swe.calc_ut(jd, swe.SE_MOON, flags)[2],
    };
    distances.EARTH = distances.SUN;
    for (const { id } of PLANET_DATA) distances[`PLANET_${id}`] = swe.calc_ut(jd, id, flags | swe.SEFLG_HELCTR)[2];

    const sun = grahaLongs.SUN;
    const moon = grahaLongs.MOON;
    const elong = norm(moon - sun);

    const month = lunarMonth(jd, elong);
    const monthName = (index) => (month.isAdhika ? `${ui.adhika} ` : '') + MASAS[lang][index];

    const tithiIdx = Math.floor(elong / 12);
    const nakIdx = Math.floor(moon / NAKSHATRA_SPAN);
    const yogaIdx = Math.floor(norm(sun + moon) / NAKSHATRA_SPAN);
    const karanaIdx = karanaIndex(elong);
    const sunRasiIdx = Math.floor(sun / 30);
    const moonRasiIdx = Math.floor(moon / 30);
    const pada = Math.floor((moon % NAKSHATRA_SPAN) / PADA_SPAN) + 1;

    const today = getLocalDate(jd, timezone);
    const dayKey = [today.key, location.lat.toFixed(2), location.lon.toFixed(2), timezone, lang].join('|');
    if (dayCache.key !== dayKey) {
        const dayStartJD = getLocalMidnightJD(jd, timezone);
        dayCache.key = dayKey;
        dayCache.events = riseAndSet(dayStartJD, location, lang);
        dayCache.eclipse = detectEclipse(swe, dayStartJD, location, (t) =>
            formatTime(t, timezone, { lang, refJD: dayStartJD + 0.5 }));
    }

    const ayanamsa = swe.get_ayanamsa_ut(jd);
    const lagnaLong = siderealAscendant(swe, jd, location.lat, location.lon, ayanamsa);

    const samvatsaraIdx = samvatsaraIndex(jd);
    return {
        simJD: jd,
        date: formatDateTime(jd, timezone, lang),
        sun,
        moon,
        elong,
        ayanamsa,
        grahaLongs,
        distances,
        samvatsara: SAMVATSARAS[lang][samvatsaraIdx],
        samvatsaraIdx,
        ayana: sun >= 270 || sun < 90 ? ui.uttarayana : ui.dakshinayana,
        amanta: monthName(month.amanta),
        amantaIdx: month.isAdhika ? -1 : month.amanta,
        purnimanta: monthName(month.purnimanta),
        soura: rashiName(sunRasiIdx, lang),
        sunRasiIdx,
        tithi: TITHIS[lang][tithiIdx],
        tithiIdx,
        tithiUntil: until((tithiIdx + 1) * 12, 'TITHI'),
        vara: VARAS[lang][today.weekday],
        varaIdx: today.weekday,
        nakshatra: NAKSHATRAS[lang][nakIdx],
        nakIdx,
        nakshatraUntil: until((nakIdx + 1) * NAKSHATRA_SPAN, 'NAKSHATRA'),
        pada,
        padaUntil: until((Math.floor(moon / PADA_SPAN) + 1) * PADA_SPAN, 'NAKSHATRA'), // both are the Moon's longitude
        moonRasi: rashiName(moonRasiIdx, lang),
        yoga: YOGAS[lang][yogaIdx],
        yogaIdx,
        yogaUntil: until((yogaIdx + 1) * NAKSHATRA_SPAN, 'YOGA'),
        karana: KARANAS[lang][karanaIdx],
        karanaIdx,
        karanaUntil: until((Math.floor(elong / 6) + 1) * 6, 'KARANA'),
        lagna: lagnaLong === null ? '—' : rashiName(Math.floor(lagnaLong / 30), lang),
        ...dayCache.events,
        eclipse: dayCache.eclipse,
    };
};
