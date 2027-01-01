// Where the real stars stand in the scene, seen from the Sun at its centre.

import { NAKSHATRA_FIGURES, SKY_FIGURES } from '../data/constellations.js';
import { NAKSHATRAS } from '../data/calendarNames.js';
import { STARS } from '../data/stars.js';
import { SYMBOLS } from '../data/symbols.js';
import { strokePoints } from './symbols.js';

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

/** The lines of the symbol of 'NAK_i' or 'RASI_i', laid over its stars on a sphere of the given radius. */
export const symbolLines = (target, radius) => {
    if (!SYMBOLS[target]) return [];
    const center = starsOfTarget(target).map((id) => starPosition(id, 1)).reduce((sum, p) => sum.map((v, i) => v + p[i]), [0, 0, 0]);
    const inPlane = Math.hypot(center[0], center[2]);
    const length = Math.hypot(...center);
    const [x, y, z] = center.map((v) => v / length);
    // Seen from inside the sphere, longitude grows to the left.
    const right = [-center[2] / inPlane, 0, center[0] / inPlane];
    const up = [-right[2] * y, right[2] * x - right[0] * z, right[0] * y];
    return SYMBOLS[target].strokes.map((stroke) => strokePoints(stroke).map(([toRight, toUp]) => {
        const [a, b] = [Math.tan(toRight * RAD), Math.tan(toUp * RAD)];
        const point = [x, y, z].map((v, i) => v + a * right[i] + b * up[i]);
        const scale = radius / Math.hypot(...point);
        return point.map((v) => v * scale);
    }));
};
