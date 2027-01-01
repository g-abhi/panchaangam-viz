// The planets as the 3D view places them: in the plane of the Earth's orbit, at their true distance from the Sun.

import { norm } from './angles.js';
import { siderealFlags, swe } from './ephemeris.js';

const RAD = Math.PI / 180;
const ORBIT_STEPS = 180;

/** Sidereal longitude seen from the Sun in degrees, and distance from the Sun along the ecliptic plane in AU. */
export const fromSun = (jd, body) => {
    if (body === swe.SE_EARTH) {
        const [sun, , distance] = swe.calc_ut(jd, swe.SE_SUN, siderealFlags());
        return { long: norm(sun + 180), dist: distance };
    }
    const [long, latitude, distance] = swe.calc_ut(jd, body, siderealFlags() | swe.SEFLG_HELCTR);
    return { long: norm(long), dist: distance * Math.cos(latitude * RAD) };
};

/** One whole orbit around the given moment as [{ long, dist }], in order of time. The last point closes it. */
export const orbitAround = (jd, body, periodDays) => {
    const points = Array.from({ length: ORBIT_STEPS + 1 }, (_, i) => fromSun(jd + (i / ORBIT_STEPS - 0.5) * periodDays, body));
    // Other planets pull slightly, so an orbit does not end exactly where it began. Spread that small gap out.
    const mismatch = points[ORBIT_STEPS].dist - points[0].dist;
    const closed = points.map(({ long, dist }, i) => ({ long, dist: dist - mismatch * (i / ORBIT_STEPS - 0.5) }));
    closed[ORBIT_STEPS] = closed[0];
    return closed;
};

/** Distance from the Sun at a longitude of an orbit from `orbitAround`. */
export const distanceAt = (orbit, long) => {
    for (let i = 1; i < orbit.length; i++) {
        const span = norm(orbit[i].long - orbit[i - 1].long);
        const along = norm(long - orbit[i - 1].long);
        if (along <= span) return orbit[i - 1].dist + (orbit[i].dist - orbit[i - 1].dist) * (along / (span || 1));
    }
    return orbit[0].dist;
};
