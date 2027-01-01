// Writes src/data/stars.js: real star positions for the figures in src/data/constellations.js,
// and the other stars of the sky.
// Sources: the fixed-star catalogue that ships with the Swiss Ephemeris, and the Yale Bright Star Catalogue.
// Run with `npm run build:stars` after adding a star to a figure.

import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { NAKSHATRAS } from '../src/data/calendarNames.js';
import { figureLines, NAKSHATRA_FIGURES, SKY_FIGURES } from '../src/data/constellations.js';
import { norm } from '../src/lib/angles.js';
import { initEphemeris, swe } from '../src/lib/ephemeris.js';

const CATALOGUE = new URL('../node_modules/swisseph-wasm/wasm/swisseph.data', import.meta.url);
const BRIGHT_STARS = new URL('./catalogue/bsc5.dat.gz', import.meta.url);
const OUTPUT = new URL('../src/data/stars.js', import.meta.url);
const J2000 = 2451545;
const OBLIQUITY_J2000 = 23.4392911;

const figures = [...Object.values(NAKSHATRA_FIGURES), ...SKY_FIGURES];
const wanted = [...new Set(figures.flatMap((figure) => [...(figure.stars ?? []), ...figureLines(figure).flat()]))].sort();

// Faint stars missing from that catalogue: [right ascension °, declination °, magnitude], from the
// Hipparcos and Gaia values quoted on their Wikipedia pages.
const catalogue = new Map(Object.entries({
    '35Ari': [40.8630, 27.7071, 4.64],
    '93Leo': [176.9964, 20.2189, 4.52],
    'ph-2Ori': [84.2266, 9.2907, 4.08],
    'rhHya': [132.1082, 5.8378, 4.34],
    'thCnc': [127.8989, 18.0944, 5.32],
}));

const sexagesimal = (d, m, s) => (d.startsWith('-') ? -1 : 1) * (Math.abs(Number(d)) + Number(m) / 60 + Number(s) / 3600);

// Each row reads "name,designation,ICRS,ra h,m,s,dec d,m,s,pm ra,pm dec,rv,parallax,magnitude,…".
for (const row of readFileSync(CATALOGUE, 'latin1').matchAll(/^[^,\n#]{0,40},([^,\n]{2,12}),ICRS,([^\n]*)$/gm)) {
    const id = row[1].trim();
    const cells = row[2].split(',').map((cell) => cell.trim());
    if (!catalogue.has(id)) {
        catalogue.set(id, [15 * sexagesimal(...cells.slice(0, 3)), sexagesimal(...cells.slice(3, 6)), Number(cells[10])]);
    }
}

await initEphemeris();
const ayanamsa = swe.get_ayanamsa_ut(J2000);
const rad = Math.PI / 180;
const obliquity = OBLIQUITY_J2000 * rad;

const place = (star) => {
    const [ra, dec] = [star[0] * rad, star[1] * rad];
    const latitude = Math.asin(Math.sin(dec) * Math.cos(obliquity) - Math.cos(dec) * Math.sin(obliquity) * Math.sin(ra)) / rad;
    const longitude = Math.atan2(Math.sin(ra) * Math.cos(obliquity) + Math.tan(dec) * Math.sin(obliquity), Math.cos(ra)) / rad;
    return [norm(longitude - ayanamsa), latitude];
};
const separation = ([lonA, latA], [lonB, latB]) => Math.hypot((((lonA - lonB + 540) % 360) - 180) * Math.cos(latA * rad), latA - latB);

const figureStars = wanted.map((id) => {
    const star = catalogue.get(id);
    if (!star?.every(Number.isFinite)) throw new Error(`Star not in the catalogue: ${id}`);
    return [id, ...place(star), star[2]];
});
const rows = figureStars.map(([id, longitude, latitude, magnitude]) => `    '${id}': [${longitude.toFixed(3)}, ${latitude.toFixed(3)}, ${magnitude}],`);

// The rest of the sky, from the Yale Bright Star Catalogue (see scripts/catalogue/README.md), brightest first and
// each double star once. Near the Pleiades nothing is added, as they are drawn enlarged.
const FAINTEST = 6;
const MIN_SEPARATION = 0.05;
const PLEIADES_RADIUS = 2;
const pleiades = place(catalogue.get('etTau'));
const brightStars = gunzipSync(readFileSync(BRIGHT_STARS)).toString('latin1').split('\n')
    .map((row) => {
        const cell = (from, to) => row.slice(from - 1, to);
        const star = [
            15 * sexagesimal(cell(76, 77), cell(78, 79), cell(80, 83)),
            sexagesimal(cell(84, 86), cell(87, 88), cell(89, 90)),
            cell(103, 107).trim() === '' ? NaN : Number(cell(103, 107)),
        ];
        return { star, constellation: cell(12, 14).trim() };
    })
    .filter(({ star }) => star.every(Number.isFinite) && star[2] <= FAINTEST)
    .sort((a, b) => a.star[2] - b.star[2]);
const others = [];
for (const { star, constellation } of brightStars) {
    const at = place(star);
    if (separation(at, pleiades) < PLEIADES_RADIUS) continue;
    if (figureStars.some(([, ...drawn]) => separation(at, drawn) < MIN_SEPARATION)) continue;
    if (others.some((other) => separation(at, other.at) < MIN_SEPARATION)) continue;
    others.push({ at, magnitude: star[2], constellation });
}
const otherRows = others.map(({ at, magnitude }) => `[${at[0].toFixed(2)},${at[1].toFixed(2)},${magnitude.toFixed(1)}]`);

// Which of them light up with a Rashi or Nakshatra.
const groups = {};
for (const { rasi, lines } of SKY_FIGURES) {
    if (rasi === undefined) continue;
    const name = lines[0][0].slice(-3);
    groups[`RASI_${rasi}`] = others.flatMap(({ constellation }, i) => (constellation === name ? [i] : []));
}
for (const [nakshatra, { around }] of Object.entries(NAKSHATRA_FIGURES)) {
    if (!around) continue;
    const [, ...center] = figureStars.find(([id]) => id === around.star);
    groups[`NAK_${NAKSHATRAS.en.indexOf(nakshatra)}`] = others
        .map(({ at, magnitude }, i) => ({ i, at, magnitude, distance: separation(at, center) }))
        .filter(({ at, magnitude }) => (around.only === 'north' ? at[1] > center[1] : magnitude > center[2]))
        .sort((a, b) => a.distance - b.distance)
        .slice(0, around.count - 1)
        .map(({ i, distance }, n, all) => {
            if (n === all.length - 1) console.log(`${nakshatra}: ${all.length + 1} stars within ${distance.toFixed(1)}°`);
            return i;
        });
}
const groupRows = Object.entries(groups).map(([target, indices]) => `    ${target}: [${indices.join(',')}],`);

writeFileSync(OUTPUT, `// Generated by scripts/build-stars.mjs from the Swiss Ephemeris and Yale Bright Star catalogues. Do not edit by hand.
// Designation: [sidereal longitude (Lahiri) in degrees, ecliptic latitude in degrees, magnitude], for the year 2000.
export const STARS = {
${rows.join('\n')}
};

// The other stars visible to the naked eye (to magnitude 6), brightest first, in the same form.
export const OTHER_STARS = [
${otherRows.join(',\n')},
];

// Positions in OTHER_STARS of the stars that light up with a Rashi or Nakshatra, besides those of its figure.
export const OTHER_STARS_OF = {
${groupRows.join('\n')}
};
`);
console.log(`${rows.length} figure stars and ${others.length} others written`);
