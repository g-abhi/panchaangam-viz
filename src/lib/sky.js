// Where the real stars stand in the scene, seen from the Sun at its centre.

import { figureLines, NAKSHATRA_FIGURES, SKY_FIGURES } from '../data/constellations.js';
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
export const starPosition = (id, radius) => skyPosition(drawnCoordinates(id), radius);

/** Scene position of a [longitude, latitude] in degrees. */
export const skyPosition = ([longitude, latitude], radius) => {
    const inPlane = radius * Math.cos(latitude * RAD);
    return [
        inPlane * Math.cos(longitude * RAD),
        radius * Math.sin(latitude * RAD),
        -inPlane * Math.sin(longitude * RAD),
    ];
};

/** Brighter stars (smaller magnitudes) are drawn larger. */
export const starSize = (id) => sizeOfMagnitude(STARS[id][2]);
export const sizeOfMagnitude = (magnitude) => Math.min(9.5, Math.max(2.4, 8.6 - 1.45 * magnitude));

const rasiFigure = (index) => SKY_FIGURES.find(({ rasi }) => rasi === Number(index));

/** The designations of the stars behind 'NAK_i' or 'RASI_i'. */
export const starsOfTarget = (target) => {
    const [kind, index] = (target ?? '').split('_');
    if (kind === 'NAK') return NAKSHATRA_FIGURES[NAKSHATRAS.en[index]].stars;
    if (kind === 'RASI') return [...new Set(figureLines(rasiFigure(index)).flat())];
    return [];
};

/**
 * A function that lays a point of the symbol of 'NAK_i' or 'RASI_i', in degrees to the right and up, over its
 * stars on a sphere of the given radius. Symbols are centred on the main stars, without the `more` ones.
 */
export const symbolPlacer = (target, radius) => {
    const [kind, index] = target.split('_');
    const center = (kind === 'RASI' ? [...new Set(rasiFigure(index).lines.flat())] : starsOfTarget(target)).map((id) => starPosition(id, 1)).reduce((sum, p) => sum.map((v, i) => v + p[i]), [0, 0, 0]);
    const inPlane = Math.hypot(center[0], center[2]);
    const length = Math.hypot(...center);
    const [x, y, z] = center.map((v) => v / length);
    // Seen from inside the sphere, longitude grows to the left.
    const right = [-center[2] / inPlane, 0, center[0] / inPlane];
    const up = [-right[2] * y, right[2] * x - right[0] * z, right[0] * y];
    return ([toRight, toUp]) => {
        const [a, b] = [Math.tan(toRight * RAD), Math.tan(toUp * RAD)];
        const point = [x, y, z].map((v, i) => v + a * right[i] + b * up[i]);
        const scale = radius / Math.hypot(...point);
        return point.map((v) => v * scale);
    };
};

/** The lines of the symbol of 'NAK_i' or 'RASI_i', laid over its stars. */
export const symbolLines = (target, radius) => {
    if (!SYMBOLS[target]) return [];
    const place = symbolPlacer(target, radius);
    return SYMBOLS[target].strokes.map((stroke) => strokePoints(stroke).map(place));
};

const figuresWith = (id) => SKY_FIGURES.filter((figure) => figureLines(figure).flat().includes(id));
const nakshatraWith = (id) => NAKSHATRAS.en.findIndex((name) => NAKSHATRA_FIGURES[name].stars.includes(id));
const gap = (a, b) => Math.hypot(...starPosition(a, 1).map((v, i) => v - starPosition(b, 1)[i]));

/**
 * What a star stands for: its Nakshatra, then the Rasi whose constellation it is in. A star with neither,
 * such as Rigel in Orion, stands for the nearest Nakshatra of its constellation.
 */
export const targetsOfStar = (id) => {
    const figures = figuresWith(id);
    const targets = figures.filter(({ rasi }) => rasi !== undefined).map(({ rasi }) => `RASI_${rasi}`);
    const nakshatra = nakshatraWith(id);
    if (nakshatra >= 0) return [`NAK_${nakshatra}`, ...targets];
    if (targets.length > 0) return targets;
    const neighbours = figures.flatMap((figure) => figureLines(figure).flat()).filter((other) => nakshatraWith(other) >= 0);
    const nearest = neighbours.reduce((best, other) => (gap(id, other) < gap(id, best) ? other : best));
    return [`NAK_${nakshatraWith(nearest)}`];
};

/** Every line between two stars, with what it stands for. Lines of Nakshatras come first. */
export const figureSegments = () => {
    const pairs = (lines, targetsOf) => lines.flatMap((chain) => chain.slice(1).map((end, i) => ({ start: chain[i], end, targets: targetsOf(chain[i]) })));
    return [
        ...NAKSHATRAS.en.flatMap((name) => pairs(NAKSHATRA_FIGURES[name].lines, targetsOfStar)),
        ...SKY_FIGURES.flatMap((figure) => pairs(figureLines(figure), figure.rasi === undefined ? targetsOfStar : () => [`RASI_${figure.rasi}`])),
    ];
};

/** The target a click selects: the first one, or the next one when it is already selected. */
export const nextTarget = (targets, current) => targets[(targets.indexOf(current) + 1) % targets.length];
