/**
 * Eclipses, rise/set times and the ascendant
 *
 * Eclipse type bitflags (from Swiss Ephemeris):
 *   SE_ECL_CENTRAL        = 1
 *   SE_ECL_NONCENTRAL     = 2
 *   SE_ECL_TOTAL           = 4
 *   SE_ECL_ANNULAR         = 8
 *   SE_ECL_PARTIAL         = 16
 *   SE_ECL_ANNULAR_TOTAL   = 32
 *   SE_ECL_PENUMBRAL       = 64
 * 
 * Solar eclipse tret indices (swe_sol_eclipse_when_loc):
 *   [0] = maximum eclipse      [1] = first contact (partial begin)
 *   [2] = second contact       [3] = third contact
 *   [4] = fourth contact       [5] = sunrise if eclipse at sunrise
 *   [6] = sunset if eclipse at sunset
 * 
 * Lunar eclipse tret indices (swe_lun_eclipse_when_loc):
 *   [0] = maximum eclipse      [1] = (reserved)
 *   [2] = partial phase begin  [3] = partial phase end
 *   [4] = totality begin       [5] = totality end
 *   [6] = penumbral begin      [7] = penumbral end
 * 
 * Solar eclipse attr indices (swe_sol_eclipse_how):
 *   [0] = magnitude (fraction of solar diameter covered)
 *   [1] = ratio of lunar to solar diameter
 *   [2] = obscuration (fraction of solar disc area covered)
 *   [3] = diameter of core shadow (km)
 *   [4] = azimuth of sun at tjd
 *   [5] = true altitude of sun above horizon at tjd
 *   [6] = apparent altitude of sun above horizon at tjd
 *   [7] = elongation of moon in degrees
 * 
 * Lunar eclipse attr indices (swe_lun_eclipse_how):
 *   [0] = umbral magnitude
 *   [1] = penumbral magnitude
 *   [4] = azimuth of moon at tjd
 *   [5] = true altitude of moon
 *   [6] = apparent altitude of moon
 *   [7] = distance of moon from opposition in degrees
 */

import { norm } from './angles.js';

// Eclipse type bitflag constants
const SE_ECL_TOTAL = 4;
const SE_ECL_ANNULAR = 8;
const SE_ECL_PARTIAL = 16;
const SE_ECL_ANNULAR_TOTAL = 32;
const SE_ECL_PENUMBRAL = 64;
// Whether the Sun is up at each contact of a solar eclipse, first to fourth
const CONTACT_VISIBLE = [512, 1024, 2048, 4096];

/**
 * Classify an eclipse from the return flags and attributes of the `*_how` functions.
 * Magnitude is a fraction of the diameter; obscuration (solar only) is a % of the disc's area.
 */
export function classifyEclipse(retFlag, attr, isSolar) {
    if (isSolar) {
        let classification = 'Unknown';
        if (retFlag & SE_ECL_TOTAL) classification = 'Total';
        else if (retFlag & SE_ECL_ANNULAR_TOTAL) classification = 'Hybrid';
        else if (retFlag & SE_ECL_ANNULAR) classification = 'Annular';
        else if (retFlag & SE_ECL_PARTIAL) classification = 'Partial';
        // Swiss Ephemeris can report slightly over 1 during totality; no more than 100% is covered.
        return { classification, magnitude: attr[0], obscuration: Math.min(attr[2], 1) * 100 };
    }
    let classification = 'Unknown';
    if (retFlag & SE_ECL_TOTAL) classification = 'Total';
    else if (retFlag & SE_ECL_PARTIAL) classification = 'Partial';
    else if (retFlag & SE_ECL_PENUMBRAL) classification = 'Penumbral';
    // A penumbral eclipse has a zero or negative umbral magnitude; report the penumbral one.
    return {
        classification,
        magnitude: classification === 'Penumbral' ? attr[1] : attr[0],
        obscuration: null,
    };
}

/**
 * Find an eclipse visible from `location` during the observer's local civil day.
 *
 * @param {object} swe - SwissEph instance
 * @param {number} dayStartJD - Local midnight that starts the day (Julian Day, UT)
 * @param {object} location - { lon, lat, alt }
 * @param {function} formatTime - Formats a Julian Day as local clock time
 * @returns {object|null}
 *   type, classification, magnitude, obscuration (solar only, % of disc area), contacts
 *   (formatted times; only what happens above the horizon), totalityDuration / overallDuration (seconds), and
 *   shadowStartJD / shadowEndJD: when the 3D view should draw the shadow.
 */
export function detectEclipse(swe, dayStartJD, location, formatTime) {
    const flags = swe.SEFLG_SWIEPH;
    const geopos = [location.lon, location.lat, location.alt || 0];
    const dayEndJD = dayStartJD + 1;
    // The search returns the next *maximum*, so start early enough to catch an eclipse that
    // peaked before midnight but is still in progress.
    const searchJD = dayStartJD - 0.2;
    const overlapsDay = (begin, end) => end >= dayStartJD && begin < dayEndJD;
    const formatContacts = (entries) =>
        Object.fromEntries(entries.filter(([, jd]) => jd > 0).map(([key, jd]) => [key, formatTime(jd)]));
    const secondsBetween = (a, b) => (a > 0 && b > 0 ? (b - a) * 86400 : null);

    const solar = swe.sol_eclipse_when_loc(searchJD, flags, geopos, 0);
    if (solar) {
        const [maxJD, ...times] = solar.tret;
        const [c1, c2, c3, c4] = CONTACT_VISIBLE.map((flag, i) => (solar.retFlag & flag ? times[i] : 0));
        // If it begins or ends below the horizon, it is seen from sunrise or until sunset.
        const riseOrSet = (kind, jd) => nextRiseOrSet(swe, jd, swe.SE_SUN, kind, geopos);
        const sunrise = c1 ? 0 : riseOrSet(swe.SE_CALC_RISE, times[0]);
        const sunset = c4 ? 0 : riseOrSet(swe.SE_CALC_SET, maxJD - 0.01);
        const begin = times[0] || maxJD;
        const end = times[3] || maxJD;
        const how = overlapsDay(c1 || sunrise || maxJD, c4 || sunset || maxJD) ? swe.sol_eclipse_how(maxJD, flags, geopos) : null;
        if (how && how.attr[0] > 0) {
            return {
                type: 'SOLAR',
                ...classifyEclipse(how.retFlag, how.attr, true),
                contacts: formatContacts([
                    ['sunrise', sunrise], ['firstContact', c1], ['secondContact', c2], ['maximum', maxJD],
                    ['thirdContact', c3], ['fourthContact', c4], ['sunset', sunset],
                ]),
                totalityDuration: secondsBetween(c2, c3),
                overallDuration: secondsBetween(c1, c4),
                shadowStartJD: begin,
                shadowEndJD: end,
                maxJD,
            };
        }
    }

    const lunar = swe.lun_eclipse_when_loc(searchJD, flags, geopos, 0);
    if (lunar) {
        const [maxJD, , partialBegin, partialEnd, totalBegin, totalEnd, penumbralBegin, penumbralEnd] = lunar.tret;
        const begin = penumbralBegin || partialBegin || maxJD;
        const end = penumbralEnd || partialEnd || maxJD;
        const how = overlapsDay(begin, end) ? swe.lun_eclipse_how(maxJD, flags, geopos) : null;
        if (how && (how.attr[0] > 0 || how.attr[1] > 0)) {
            const info = classifyEclipse(how.retFlag, how.attr, false);
            const isPenumbral = info.classification === 'Penumbral';
            return {
                type: 'LUNAR',
                ...info,
                contacts: formatContacts([
                    ['penumbralBegin', penumbralBegin], ['partialBegin', partialBegin],
                    ['totalityBegin', totalBegin], ['maximum', maxJD], ['totalityEnd', totalEnd],
                    ['partialEnd', partialEnd], ['penumbralEnd', penumbralEnd],
                ]),
                totalityDuration: secondsBetween(totalBegin, totalEnd),
                overallDuration: secondsBetween(penumbralBegin, penumbralEnd),
                // A penumbral eclipse has no umbral phase, so there is no red shadow to draw.
                shadowStartJD: isPenumbral ? null : partialBegin || begin,
                shadowEndJD: isPenumbral ? null : partialEnd || end,
                maxJD,
            };
        }
    }

    return null;
}

/**
 * Time of the next rise or set after `jd` (Julian Day, UT), for average air pressure and temperature.
 *
 * @param {number} kind - swe.SE_CALC_RISE or swe.SE_CALC_SET
 * @param {number[]} geopos - [longitude, latitude, altitude]
 * @returns {number|null} null when the body does not rise or set (polar day or night)
 */
export const nextRiseOrSet = (swe, jd, body, kind, geopos) =>
    swe.rise_trans(jd, body, null, swe.SEFLG_SWIEPH, kind, geopos, 1013.25, 15)?.[0] || null;

/** Sidereal ascendant (Lagna) in degrees [0, 360), or null where it is undefined. */
export const siderealAscendant = (swe, jd, lat, lon, ayanamsa) => {
    const ascendant = swe.houses(jd, lat, lon, 'W').ascmc[0];
    return Number.isFinite(ascendant) ? norm(ascendant - ayanamsa) : null;
};
