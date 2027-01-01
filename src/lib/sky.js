// Where the real stars stand in the scene, seen from the Sun at its centre.

import { NAKSHATRA_FIGURES, SKY_FIGURES } from '../data/constellations.js';
import { NAKSHATRAS } from '../data/calendarNames.js';
import { STARS } from '../data/stars.js';

const RAD = Math.PI / 180;

// The Pleiades span barely 1° of sky, so they are drawn larger around Alcyone to tell them apart.
const PLEIADES = new Set(NAKSHATRA_FIGURES.Krittika.stars);
const PLEIADES_CENTER = STARS.etTau;
const PLEIADES_SCALE = 5;

const drawnCoordinates = (id) => (PLEIADES.has(id)
    ? [0, 1].map((axis) => PLEIADES_CENTER[axis] + (STARS[id][axis] - PLEIADES_CENTER[axis]) * PLEIADES_SCALE)
    : STARS[id]);

/** Scene position of a star on a sphere of the given radius. The ecliptic is the plane y = 0. */
export const starPosition = (id, radius) => {
    const [longitude, latitude] = drawnCoordinates(id);
    const inPlane = radius * Math.cos(latitude * RAD);
    return [
        inPlane * Math.cos(longitude * RAD),
        radius * Math.sin(latitude * RAD),
        -inPlane * Math.sin(longitude * RAD),
    ];
};

/** Brighter stars (smaller magnitudes) are drawn larger. */
export const starSize = (id) => Math.min(9.5, Math.max(2.4, 8.6 - 1.45 * STARS[id][2]));

/** The designations of the stars behind 'NAK_i' or 'RASI_i'. */
export const starsOfTarget = (target) => {
    const [kind, index] = (target ?? '').split('_');
    if (kind === 'NAK') return NAKSHATRA_FIGURES[NAKSHATRAS.en[index]].stars;
    if (kind === 'RASI') return [...new Set(SKY_FIGURES.find(({ rasi }) => rasi === Number(index)).lines.flat())];
    return [];
};
