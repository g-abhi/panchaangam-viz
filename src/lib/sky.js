// Where the real stars stand in the scene, seen from the Sun at its centre.

import { figureLines, NAKSHATRA_FIGURES, SKY_FIGURES } from '../data/constellations.js';
import { NAKSHATRAS } from '../data/calendarNames.js';
import { STARS } from '../data/stars.js';
import { SYMBOLS } from '../data/symbols.js';
import { bendToStars, strokePoints } from './symbols.js';

const RAD = Math.PI / 180;

// The Pleiades span barely 1° of sky, so they are drawn larger around Alcyone to tell them apart.
const PLEIADES = new Set(NAKSHATRA_FIGURES[NAKSHATRAS.en[2]].stars);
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

/** Stars that the symbol of a Nakshatra follows although they are not part of it, as a chain. */
export const bodyOfTarget = (target) => {
    const [kind, index] = (target ?? '').split('_');
    return (kind === 'NAK' && NAKSHATRA_FIGURES[NAKSHATRAS.en[index]].body) || [];
};

/**
 * The plane a symbol is drawn on: it touches the sky at the middle of the main stars (without the `more` ones),
 * and its units are degrees to the right and up.
 */
const symbolPlane = (target) => {
    const [kind, index] = target.split('_');
    const center = (kind === 'RASI' ? [...new Set(rasiFigure(index).lines.flat())] : starsOfTarget(target))
        .map((id) => starPosition(id, 1)).reduce((sum, p) => sum.map((v, i) => v + p[i]), [0, 0, 0]);
    const inPlane = Math.hypot(center[0], center[2]);
    const length = Math.hypot(...center);
    const middle = center.map((v) => v / length);
    // Seen from inside the sphere, longitude grows to the left.
    const right = [-center[2] / inPlane, 0, center[0] / inPlane];
    const up = [-right[2] * middle[1], right[2] * middle[0] - right[0] * middle[2], right[0] * middle[1]];
    return { middle, right, up };
};

/** A function that lays a point of the symbol of 'NAK_i' or 'RASI_i' over its stars on a sphere of the given radius. */
export const symbolPlacer = (target, radius) => {
    const { middle, right, up } = symbolPlane(target);
    return ([toRight, toUp]) => {
        const [a, b] = [Math.tan(toRight * RAD), Math.tan(toUp * RAD)];
        const point = middle.map((v, i) => v + a * right[i] + b * up[i]);
        const scale = radius / Math.hypot(...point);
        return point.map((v) => v * scale);
    };
};

/** Where the stars of a target are on the plane of its symbol. */
export const starsOnSymbol = (target) => {
    const { middle, right, up } = symbolPlane(target);
    const along = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    return starsOfTarget(target).map((id) => {
        const star = starPosition(id, 1);
        return [right, up].map((axis) => Math.atan(along(star, axis) / along(star, middle)) / RAD);
    });
};

// A Nakshatra's outline passes through all its stars. A Rashi's stars are mostly the bones inside its body,
// so only the ones close to the outline pull it.
const REACH = { NAK: 2, RASI: 0.6 };
const strokesCache = new Map();

/** The symbol of 'NAK_i' or 'RASI_i' as lines of points on its plane. */
export const symbolStrokes = (target) => {
    if (!SYMBOLS[target]) return [];
    if (!strokesCache.has(target)) {
        strokesCache.set(target, bendToStars(SYMBOLS[target].strokes.map(strokePoints), starsOnSymbol(target), REACH[target.split('_')[0]]));
    }
    return strokesCache.get(target);
};

/** The lines of the symbol of 'NAK_i' or 'RASI_i', laid over its stars. */
export const symbolLines = (target, radius) => {
    const strokes = symbolStrokes(target);
    return strokes.length > 0 ? strokes.map((line) => line.map(symbolPlacer(target, radius))) : [];
};

const figuresWith = (id) => SKY_FIGURES.filter((figure) => figureLines(figure).flat().includes(id));
const nakshatraWith = (id) => NAKSHATRAS.en.findIndex((name) => NAKSHATRA_FIGURES[name].stars.includes(id));
const gap = (a, b) => Math.hypot(...starPosition(a, 1).map((v, i) => v - starPosition(b, 1)[i]));

/**
 * What a star stands for: its Nakshatra, then the Rashi whose constellation it is in. A star with neither,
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

/**
 * Something picked out in the sky along with a Nakshatra or Rashi: 'STAR_alOri' or 'FIGURE_Orion'.
 * These are the stars of such a constellation (none for a single star or nothing).
 */
export const starsOfFigure = (sky) => {
    const figure = sky?.startsWith('FIGURE_') && SKY_FIGURES.find(({ name }) => name === sky.slice(7));
    return figure ? [...new Set(figureLines(figure).flat())] : [];
};

/** The Nakshatras and Rashis that a star or constellation goes with. */
export const targetsOfSky = (sky) => {
    if (sky.startsWith('STAR_')) return targetsOfStar(sky.slice(5));
    const nakshatras = starsOfFigure(sky).map(nakshatraWith).filter((i) => i >= 0).sort((a, b) => a - b).map((i) => `NAK_${i}`);
    const { rasi } = SKY_FIGURES.find(({ name }) => name === sky.slice(7));
    return [...new Set(rasi === undefined ? nakshatras : [`RASI_${rasi}`, ...nakshatras])];
};

/** Whether a star is one of the stars of its own first target, rather than a neighbour in the same constellation. */
export const belongsToTarget = (id) => starsOfTarget(targetsOfStar(id)[0]).includes(id);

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
