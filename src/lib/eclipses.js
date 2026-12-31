/**
 * Eclipses, rise/set times and the ascendant
 * 
 * Provides correct WASM-level wrappers for Swiss Ephemeris eclipse functions.
 * The swisseph-wasm npm wrapper has incorrect parameter signatures for eclipse
 * and rise_trans functions — it passes individual numbers where the underlying
 * C API expects heap-allocated pointers to arrays.
 * 
 * This module bypasses the broken wrappers by directly calling the C functions
 * via Emscripten's ccall with correct pointer-based signatures.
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

// Eclipse type bitflag constants
const SE_ECL_TOTAL = 4;
const SE_ECL_ANNULAR = 8;
const SE_ECL_PARTIAL = 16;
const SE_ECL_ANNULAR_TOTAL = 32;
const SE_ECL_PENUMBRAL = 64;

/**
 * Allocate a double array on the Emscripten heap and optionally fill it.
 * @returns {{ ptr: number, read: () => number[], free: () => void }}
 */
function heapDoubles(module, count, fillValues) {
    const ptr = module._malloc(count * Float64Array.BYTES_PER_ELEMENT);
    if (fillValues) {
        for (let i = 0; i < fillValues.length; i++) {
            module.HEAPF64[ptr / 8 + i] = fillValues[i];
        }
    }
    return {
        ptr,
        read: () => {
            const arr = [];
            for (let i = 0; i < count; i++) {
                arr.push(module.HEAPF64[ptr / 8 + i]);
            }
            return arr;
        },
        free: () => module._free(ptr),
    };
}

/**
 * Find next solar eclipse visible at a given location.
 * @param {object} swe - SwissEph instance (must have SweModule initialized)
 * @param {number} jdStart - Julian Day to start searching from
 * @param {number} flags - Ephemeris flags (e.g. SEFLG_SWIEPH)
 * @param {number[]} geopos - [longitude, latitude, altitude]
 * @param {number} backward - 0 = forward search, 1 = backward
 * @returns {{ retFlag: number, tret: number[], attr: number[] } | null}
 */
export function solarEclipseWhenLoc(swe, jdStart, flags, geopos, backward = 0) {
    const M = swe.SweModule;
    const geo = heapDoubles(M, 3, geopos);
    const tret = heapDoubles(M, 10);
    const attr = heapDoubles(M, 20);
    const serr = M._malloc(256);

    try {
        const retFlag = M.ccall(
            'swe_sol_eclipse_when_loc',
            'number',
            ['number', 'number', 'pointer', 'pointer', 'pointer', 'number', 'pointer'],
            [jdStart, flags, geo.ptr, tret.ptr, attr.ptr, backward, serr]
        );
        if (retFlag < 0) return null;
        return { retFlag, tret: tret.read(), attr: attr.read() };
    } catch (e) {
        console.error('solarEclipseWhenLoc error:', e);
        return null;
    } finally {
        geo.free();
        tret.free();
        attr.free();
        M._free(serr);
    }
}

/**
 * Compute solar eclipse attributes at a specific time and location.
 * @returns {{ retFlag: number, attr: number[] } | null}
 */
export function solarEclipseHow(swe, jd, flags, geopos) {
    const M = swe.SweModule;
    const geo = heapDoubles(M, 3, geopos);
    const attr = heapDoubles(M, 20);
    const serr = M._malloc(256);

    try {
        const retFlag = M.ccall(
            'swe_sol_eclipse_how',
            'number',
            ['number', 'number', 'pointer', 'pointer', 'pointer'],
            [jd, flags, geo.ptr, attr.ptr, serr]
        );
        if (retFlag < 0) return null;
        return { retFlag, attr: attr.read() };
    } catch (e) {
        console.error('solarEclipseHow error:', e);
        return null;
    } finally {
        geo.free();
        attr.free();
        M._free(serr);
    }
}

/**
 * Find next lunar eclipse visible at a given location.
 * @returns {{ retFlag: number, tret: number[], attr: number[] } | null}
 */
export function lunarEclipseWhenLoc(swe, jdStart, flags, geopos, backward = 0) {
    const M = swe.SweModule;
    const geo = heapDoubles(M, 3, geopos);
    const tret = heapDoubles(M, 10);
    const attr = heapDoubles(M, 20);
    const serr = M._malloc(256);

    try {
        const retFlag = M.ccall(
            'swe_lun_eclipse_when_loc',
            'number',
            ['number', 'number', 'pointer', 'pointer', 'pointer', 'number', 'pointer'],
            [jdStart, flags, geo.ptr, tret.ptr, attr.ptr, backward, serr]
        );
        if (retFlag < 0) return null;
        return { retFlag, tret: tret.read(), attr: attr.read() };
    } catch (e) {
        console.error('lunarEclipseWhenLoc error:', e);
        return null;
    } finally {
        geo.free();
        tret.free();
        attr.free();
        M._free(serr);
    }
}

/**
 * Compute lunar eclipse attributes at a specific time and location.
 * @returns {{ retFlag: number, attr: number[] } | null}
 */
export function lunarEclipseHow(swe, jd, flags, geopos) {
    const M = swe.SweModule;
    const geo = heapDoubles(M, 3, geopos);
    const attr = heapDoubles(M, 20);
    const serr = M._malloc(256);

    try {
        const retFlag = M.ccall(
            'swe_lun_eclipse_how',
            'number',
            ['number', 'number', 'pointer', 'pointer', 'pointer'],
            [jd, flags, geo.ptr, attr.ptr, serr]
        );
        if (retFlag < 0) return null;
        return { retFlag, attr: attr.read() };
    } catch (e) {
        console.error('lunarEclipseHow error:', e);
        return null;
    } finally {
        geo.free();
        attr.free();
        M._free(serr);
    }
}

/**
 * Compute sunrise or sunset for a given location.
 * Properly wraps swe_rise_trans with correct C API signatures.
 * 
 * C signature:
 *   int32 swe_rise_trans(double tjd_ut, int32 ipl, char *starname,
 *                        int32 epheflag, int32 rsmi, double *geopos,
 *                        double atpress, double attemp,
 *                        double *tret, char *serr)
 * 
 * @param {object} swe - SwissEph instance
 * @param {number} jd - Julian Day (UT)
 * @param {number} planet - Planet number (e.g. swe.SE_SUN)
 * @param {number} epheflag - Ephemeris flag
 * @param {number} rsmi - Rise/set flag (SE_CALC_RISE=1, SE_CALC_SET=2)
 * @param {number[]} geopos - [longitude, latitude, altitude]
 * @param {number} [pressure=1013.25] - Atmospheric pressure in mbar
 * @param {number} [temperature=15] - Temperature in °C
 * @returns {number | null} - Julian Day of the event, or null on error
 */
export function riseTransFixed(swe, jd, planet, epheflag, rsmi, geopos, pressure = 1013.25, temperature = 15) {
    const M = swe.SweModule;
    const geo = heapDoubles(M, 3, geopos);
    const tret = heapDoubles(M, 4);
    const serr = M._malloc(256);
    // Empty star name (null pointer works for planets)
    const starPtr = M._malloc(2);
    M.HEAP8[starPtr] = 0; // null-terminated empty string

    try {
        const retFlag = M.ccall(
            'swe_rise_trans',
            'number',
            ['number', 'number', 'pointer', 'number', 'number', 'pointer', 'number', 'number', 'pointer', 'pointer'],
            [jd, planet, starPtr, epheflag, rsmi, geo.ptr, pressure, temperature, tret.ptr, serr]
        );
        // -2 = the body never rises/sets (polar day or night)
        if (retFlag < 0) return null;
        return tret.read()[0] || null;
    } catch (e) {
        console.error('riseTransFixed error:', e);
        return null;
    } finally {
        geo.free();
        tret.free();
        M._free(serr);
        M._free(starPtr);
    }
}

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
 *   (formatted times), totalityDuration / overallDuration (seconds), and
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

    const solar = solarEclipseWhenLoc(swe, searchJD, flags, geopos);
    if (solar) {
        const [maxJD, c1, c2, c3, c4] = solar.tret;
        const begin = c1 || maxJD;
        const end = c4 || maxJD;
        const how = overlapsDay(begin, end) ? solarEclipseHow(swe, maxJD, flags, geopos) : null;
        if (how && how.attr[0] > 0) {
            return {
                type: 'SOLAR',
                ...classifyEclipse(how.retFlag, how.attr, true),
                contacts: formatContacts([
                    ['firstContact', c1], ['secondContact', c2], ['maximum', maxJD],
                    ['thirdContact', c3], ['fourthContact', c4],
                ]),
                totalityDuration: secondsBetween(c2, c3),
                overallDuration: secondsBetween(c1, c4),
                shadowStartJD: begin,
                shadowEndJD: end,
                maxJD,
            };
        }
    }

    const lunar = lunarEclipseWhenLoc(swe, searchJD, flags, geopos);
    if (lunar) {
        const [maxJD, , partialBegin, partialEnd, totalBegin, totalEnd, penumbralBegin, penumbralEnd] = lunar.tret;
        const begin = penumbralBegin || partialBegin || maxJD;
        const end = penumbralEnd || partialEnd || maxJD;
        const how = overlapsDay(begin, end) ? lunarEclipseHow(swe, maxJD, flags, geopos) : null;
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
 * Compute the Sidereal Ascendant (Lagnam) in degrees [0, 360) using the
 * underlying C `swe_houses` function with properly allocated output arrays.
 * (The swisseph-wasm JS wrapper omits the cusps/ascmc pointers and returns a status code.)
 *
 * @param {object} swe - Initialized SwissEph instance
 * @param {number} jd - Julian Day (UT)
 * @param {number} lat - Observer latitude (degrees)
 * @param {number} lon - Observer longitude (degrees)
 * @param {number} ayanamsa - Lahiri ayanamsa (degrees)
 * @returns {number|null} Sidereal ascendant longitude in [0, 360), or null on error
 */
export function calcLagnamFixed(swe, jd, lat, lon, ayanamsa) {
    const mod = swe.SweModule;
    if (!mod) return null;

    const cusps = heapDoubles(mod, 13);
    const ascmc = heapDoubles(mod, 10);

    try {
        // 'W' (Whole Sign) = charCode 87; falls back to 'P' (Placidus) = 80 if needed
        let rc = mod.ccall(
            'swe_houses',
            'number',
            ['number', 'number', 'number', 'number', 'number', 'number'],
            [jd, lat, lon, 87, cusps.ptr, ascmc.ptr]
        );
        if (rc < 0) {
            rc = mod.ccall(
                'swe_houses',
                'number',
                ['number', 'number', 'number', 'number', 'number', 'number'],
                [jd, lat, lon, 80, cusps.ptr, ascmc.ptr]
            );
        }
        if (rc < 0) return null;

        const ascTrop = ascmc.read()[0];
        if (!Number.isFinite(ascTrop)) return null;
        return (((ascTrop - ayanamsa) % 360) + 360) % 360;
    } finally {
        cusps.free();
        ascmc.free();
    }
}
