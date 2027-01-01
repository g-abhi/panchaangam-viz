// Jupiter's path as seen from Earth, for the animation about its apparent backward motion.

import { siderealFlags, swe } from './ephemeris.js';

const RAD = Math.PI / 180;
const turn = (from, to) => ((to - from + 540) % 360) - 180;

const seenFromEarth = (jd) => swe.calc_ut(jd, swe.SE_JUPITER, siderealFlags())[0];
const fromSun = (jd, body) => swe.calc_ut(jd, body, siderealFlags() | swe.SEFLG_HELCTR);

/** One sample per day: `seen` and `orbit` are longitudes from Earth and from the Sun; `earth` and `jupiter` are [x, y] in AU. */
export const jupiterPath = (startJD, days) => Array.from({ length: days + 1 }, (_, day) => {
    const jd = startJD + day;
    const [earth, jupiter] = [swe.SE_EARTH, swe.SE_JUPITER].map((body) => {
        const [longitude, , distance] = fromSun(jd, body);
        return { longitude, xy: [distance * Math.cos(longitude * RAD), distance * Math.sin(longitude * RAD)] };
    });
    return { jd, seen: seenFromEarth(jd), orbit: jupiter.longitude, earthLongitude: earth.longitude, earth: earth.xy, jupiter: jupiter.xy };
});

/** The state at a fractional day. `seenSpeed` and `orbitSpeed` are in degrees per day; backward is negative. */
export const pathAt = (path, day) => {
    const i = Math.min(Math.floor(day), path.length - 2);
    const [a, b] = [path[i], path[i + 1]];
    const t = day - i;
    const mix = (from, to) => from + (to - from) * t;
    const mixPoint = (key) => a[key].map((value, axis) => mix(value, b[key][axis]));
    return {
        jd: a.jd + t,
        seen: a.seen + turn(a.seen, b.seen) * t,
        earth: mixPoint('earth'),
        jupiter: mixPoint('jupiter'),
        seenSpeed: turn(a.seen, b.seen),
        orbitSpeed: turn(a.orbit, b.orbit),
    };
};

/** The day, with a fraction, each time `value(sample)` changes sign along the path. */
const signChanges = (path, value) => path.slice(1).flatMap((sample, i) => {
    const [before, after] = [value(path[i]), value(sample)];
    return Math.sign(before) !== Math.sign(after) && Math.abs(after - before) < 90 ? [i + before / (before - after)] : [];
});

/** When Jupiter crosses the start of a Rashi, in either direction. */
export const rasiCrossings = (path, rasi) => signChanges(path, ({ seen }) => turn(rasi * 30, seen));

/** When Earth passes between the Sun and Jupiter. */
export const overtakings = (path) => signChanges(path, ({ earthLongitude, orbit }) => turn(orbit, earthLongitude));
