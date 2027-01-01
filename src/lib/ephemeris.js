// Swiss Ephemeris access and the root-finding built on top of it.
// All longitudes are geocentric, apparent and sidereal (Lahiri ayanamsa).

import SwissEph from 'swisseph-wasm';
import { norm } from './angles.js';

/** One shared WASM instance; the library keeps global state, so there must never be two. */
export const swe = new SwissEph();

/**
 * Replaces the library's own `calc_ut`, which reserves room for 4 numbers although Swiss Ephemeris
 * always writes 6. The other 2 overwrote its cached planet data, so later positions of Mercury to
 * Saturn came out wrong by up to tens of degrees.
 *
 * @returns {number[]} [longitude, latitude, distance, and the speed of each (0 without SEFLG_SPEED)]
 */
swe.calc_ut = (jd, body, flags) => {
    const M = swe.SweModule;
    const result = M._malloc(6 * Float64Array.BYTES_PER_ELEMENT);
    const error = M._malloc(256);
    try {
        M.ccall('swe_calc_ut', 'number', ['number', 'number', 'number', 'pointer', 'pointer'], [jd, body, flags, result, error]);
        return Array.from(M.HEAPF64.subarray(result / 8, result / 8 + 6));
    } finally {
        M._free(result);
        M._free(error);
    }
};

let initPromise = null;

/** Load the WASM module once and select the Lahiri ayanamsa. Safe to call repeatedly. */
export const initEphemeris = () => {
    if (!initPromise) {
        initPromise = swe
            .initSwissEph()
            .then(() => swe.set_sid_mode(swe.SE_SIDM_LAHIRI, 0, 0))
            .catch((error) => {
                initPromise = null; // allow a retry
                throw error;
            });
    }
    return initPromise;
};

export const siderealFlags = () => swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL;

const MEAN_ELONGATION_RATE = 12.19; // °/day, Moon relative to Sun
const MEAN_SUN_RATE = 0.9856;       // °/day

export const sunLongitude = (jd) => norm(swe.calc_ut(jd, swe.SE_SUN, siderealFlags())[0]);
export const moonLongitude = (jd) => norm(swe.calc_ut(jd, swe.SE_MOON, siderealFlags())[0]);
export const elongation = (jd) => norm(moonLongitude(jd) - sunLongitude(jd));

/** Signed difference in (-180, 180]. */
const wrap180 = (deg) => {
    const d = norm(deg);
    return d > 180 ? d - 360 : d;
};

/**
 * The new moon that bounds the current lunar month: the last one at or before `jd`
 * (`direction` = -1) or the first one after it (`direction` = 1).
 */
export const findNewMoon = (jd, direction) => {
    // The elongation at `jd` itself picks the right month, however close `jd` is to a new moon.
    const elong = elongation(jd);
    let t = direction < 0
        ? jd - elong / MEAN_ELONGATION_RATE
        : jd + (360 - elong) / MEAN_ELONGATION_RATE;
    for (let i = 0; i < 12; i++) {
        const step = wrap180(elongation(t)) / MEAN_ELONGATION_RATE;
        t -= step;
        if (Math.abs(step) < 1e-7) break;
    }
    return t;
};

const TRANSIT_ANGLE = {
    TITHI: elongation,
    KARANA: elongation,
    YOGA: (jd) => norm(sunLongitude(jd) + moonLongitude(jd)),
    NAKSHATRA: moonLongitude,
};

/** Newton–Raphson search for the moment the given angle reaches `target` degrees, near `jd`. */
export const findTransit = (jd, target, type) => {
    const angle = TRANSIT_ANGLE[type];
    const h = 0.0001;
    let t = jd;
    for (let i = 0; i < 10; i++) {
        const diff = wrap180(target - angle(t));
        if (Math.abs(diff) < 1e-8) break;
        t += diff / (wrap180(angle(t + h) - angle(t)) / h);
    }
    return t;
};

const rasiOfSunAt = (jd) => Math.floor(sunLongitude(jd) / 30);

const ugadiCache = new Map();

/**
 * Start of the lunar new year (Ugadi) in a Gregorian year: the new moon that begins Chaitra,
 * or the intercalary (Adhika) Chaitra when there is one.
 */
export const findUgadi = (year) => {
    if (ugadiCache.has(year)) return ugadiCache.get(year);

    // Mesha Sankranti: the Sun at 0° sidereal, around mid-April.
    let sankranti = swe.julday(year, 4, 14, 0);
    for (let i = 0; i < 10; i++) {
        sankranti -= wrap180(sunLongitude(sankranti)) / MEAN_SUN_RATE;
    }

    const nijaStart = findNewMoon(sankranti, -1);
    const previousStart = findNewMoon(nijaStart - 1, -1);
    // No Sankranti between the two new moons means the earlier month was Adhika Chaitra.
    const ugadi = rasiOfSunAt(previousStart) === rasiOfSunAt(nijaStart) ? previousStart : nijaStart;
    ugadiCache.set(year, ugadi);
    return ugadi;
};
