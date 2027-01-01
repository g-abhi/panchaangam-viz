import test from 'node:test';
import assert from 'node:assert/strict';
import { linkNames } from '../src/lib/skyNames.js';
import { figureLines, NAKSHATRA_FIGURES, SKY_FIGURES } from '../src/data/constellations.js';
import { SYMBOLS } from '../src/data/symbols.js';
import { FACT_TABLES, NAKSHATRAS_OFF_ZODIAC } from '../src/data/factTables.js';
import { OTHER_STARS, OTHER_STARS_OF, STARS } from '../src/data/stars.js';
import { starName } from '../src/lib/starNames.js';
import { insideOfLines } from '../src/lib/symbolFill.js';
import { belongsToTarget, bodyOfTarget, figureSegments, nextTarget, skyPosition, starPosition, starsOfTarget, starsOnSymbol, symbolLines, symbolStrokes, targetsOfStar } from '../src/lib/sky.js';

test('every star used in a figure has a position', () => {
    for (const figure of [...Object.values(NAKSHATRA_FIGURES), ...SKY_FIGURES]) {
        for (const id of [...(figure.stars ?? []), ...figureLines(figure).flat()]) assert.ok(STARS[id], id);
    }
});

test('well-known stars stand where published sidereal positions put them', () => {
    // Lahiri longitudes: Spica defines 180°; the others are its published separations along the ecliptic.
    for (const [id, longitude, latitude] of [['alVir', 180, -2.05], ['alLeo', 126, 0.46], ['alTau', 45.9, -5.47], ['alSco', 225.9, -4.57]]) {
        assert.ok(Math.abs(STARS[id][0] - longitude) < 0.1, `${id} longitude ${STARS[id][0]}`);
        assert.ok(Math.abs(STARS[id][1] - latitude) < 0.05, `${id} latitude ${STARS[id][1]}`);
    }
});

test('stars lie on the sphere, and every Nakṣatra and Rāśi has some', () => {
    assert.ok(Math.abs(Math.hypot(...starPosition('alBoo', 100)) - 100) < 1e-9);
    for (let i = 0; i < 27; i++) assert.ok(starsOfTarget(`NAK_${i}`).length > 0);
    for (let i = 0; i < 12; i++) assert.ok(starsOfTarget(`RASI_${i}`).length > 3);
});

test('every Rāśi and Nakṣatra has a symbol, drawn close to its stars', () => {
    assert.equal(Object.keys(SYMBOLS).length, 39);
    for (const target of Object.keys(SYMBOLS)) {
        const points = symbolLines(target, 1).flat();
        assert.ok(points.every((p) => Math.abs(Math.hypot(...p) - 1) < 1e-9), target);
        if (target === 'NAK_23') continue; // a circle around its stars
        // No star is more than 8° from the drawing.
        for (const id of starsOfTarget(target)) {
            const star = starPosition(id, 1);
            const nearest = Math.min(...points.map((p) => Math.hypot(p[0] - star[0], p[1] - star[1], p[2] - star[2])));
            assert.ok(nearest < 0.14, `${target} ${id} ${nearest}`);
        }
    }
});

test('the lion faces west, with its tail at Denebola', () => {
    const points = symbolLines('RASI_4', 1).flat();
    const tail = starPosition('beLeo', 1);
    assert.ok(Math.min(...points.map((p) => Math.hypot(p[0] - tail[0], p[1] - tail[1], p[2] - tail[2]))) < 0.03);
});

test('the article on Nakṣatra stars matches the star data', () => {
    const zodiac = new Set(SKY_FIGURES.filter(({ rasi }) => rasi !== undefined).map(({ lines }) => lines[0][0].slice(-3)));
    const offZodiac = Object.values(NAKSHATRA_FIGURES).flatMap(({ stars }, i) => (stars.some((id) => zodiac.has(id.slice(-3))) ? [] : [i]));
    assert.deepEqual(NAKSHATRAS_OFF_ZODIAC, offZodiac);
    assert.deepEqual(FACT_TABLES.nakshatra_stars.rows.map((row) => row[2].en), [
        'Taurus (Vṛṣabha) / Gemini (Mithuna)', 'Gemini (Mithuna)', 'Cancer (Karka)', 'Virgo (Kanyā)', 'Libra (Tulā)', 'Capricorn (Makara)', 'Capricorn (Makara) / Aquarius (Kumbha)', 'Aquarius (Kumbha) / Pisces (Mīna)', 'Pisces (Mīna)',
    ]);
    for (const row of FACT_TABLES.nakshatra_stars.rows) {
        for (const cell of row) {
            for (const lang of ['en', 'te']) assert.ok(linkNames(cell[lang], cell).some(({ target }) => target), cell[lang]);
        }
    }
    const before = (index, id) => (index * 40) / 3 - STARS[id][0];
    assert.equal(Math.round(before(17, 'alSco')), 1);
    assert.equal(Math.round(before(14, 'alBoo')), 6);
});

test('clicking a star selects its Nakṣatra, then its Rāśi', () => {
    assert.deepEqual(targetsOfStar('alLeo'), ['NAK_9', 'RASI_4']); // Regulus: Magha, Leo
    assert.deepEqual(targetsOfStar('alSco'), ['NAK_17', 'RASI_7']); // Antares: Jyeshtha, Scorpio
    assert.deepEqual(targetsOfStar('alBoo'), ['NAK_14']); // Arcturus: Svati, outside the zodiac
    assert.deepEqual(targetsOfStar('beGem'), ['NAK_6', 'RASI_2']);
    assert.deepEqual(targetsOfStar('deCap'), ['RASI_9']);
    assert.match(targetsOfStar('beOri')[0], /^NAK_[45]$/); // Rigel: a Nakshatra in Orion
    assert.equal(nextTarget(['NAK_9', 'RASI_4'], 'SUN'), 'NAK_9');
    assert.equal(nextTarget(['NAK_9', 'RASI_4'], 'NAK_9'), 'RASI_4');
    assert.equal(nextTarget(['NAK_9', 'RASI_4'], 'RASI_4'), 'NAK_9');
    for (const id of Object.keys(STARS)) assert.ok(targetsOfStar(id).length > 0, id);
    for (const { targets } of figureSegments()) assert.ok(targets.length > 0);
});

test('the other stars are real naked-eye stars, each drawn once', () => {
    assert.ok(OTHER_STARS.length > 4500, String(OTHER_STARS.length));
    assert.ok(OTHER_STARS.every(([, , magnitude]) => magnitude >= -1.5 && magnitude <= 6));
    // Sirius, the brightest: sidereal longitude about 80.2°, latitude -39.6°.
    const [longitude, latitude] = OTHER_STARS.reduce((best, star) => (star[2] < best[2] ? star : best));
    assert.ok(Math.abs(longitude - 80.2) < 0.2 && Math.abs(latitude + 39.6) < 0.1, `${longitude} ${latitude}`);
});

test('stars that fill out a constellation belong to it', () => {
    for (const { lines, more = [] } of SKY_FIGURES) {
        for (const id of more.flat()) assert.equal(id.slice(-3), lines[0][0].slice(-3), id);
    }
});

test('the tint fills closed shapes only', () => {
    const picture = ['......', '.####.', '.#..#.', '.####.', '......'].join('');
    const isLine = Uint8Array.from(picture, (c) => (c === '#' ? 1 : 0));
    assert.deepEqual([...insideOfLines(isLine, 6, 5)], [...['......', '.####.', '.####.', '.####.', '......'].join('')].map((c) => (c === '#' ? 1 : 0)));
    isLine[13] = 0; // a gap lets the outside in
    assert.equal(insideOfLines(isLine, 6, 5)[14], 0);
});

test('every Rāśi lights its whole constellation, and the large Nakṣatras their full number', () => {
    for (let i = 0; i < 12; i++) assert.ok(starsOfTarget(`RASI_${i}`).length + OTHER_STARS_OF[`RASI_${i}`].length >= 25, `RASI_${i}`);
    assert.equal(1 + OTHER_STARS_OF.NAK_23.length, 100);
    assert.equal(1 + OTHER_STARS_OF.NAK_26.length, 32);
    assert.ok(OTHER_STARS_OF.NAK_26.every((i) => OTHER_STARS[i][1] > STARS.zePsc[1]));
    for (const indices of Object.values(OTHER_STARS_OF)) assert.ok(indices.every((i) => OTHER_STARS[i]));
});

test('every star of a Nakṣatra lies on the outline of its symbol', () => {
    for (let i = 0; i < 27; i++) {
        if (i === 23) continue; // a circle around its stars
        const points = symbolStrokes(`NAK_${i}`).flat();
        for (const [x, y] of starsOnSymbol(`NAK_${i}`)) {
            const nearest = Math.min(...points.map((p) => Math.hypot(p[0] - x, p[1] - y)));
            assert.ok(nearest < 0.15, `NAK_${i} ${nearest}`);
        }
    }
});

test('the circle of Śatabhiṣā holds its hundred stars', () => {
    const center = starPosition('laAqr', 1);
    const apart = (p) => Math.acos(p[0] * center[0] + p[1] * center[1] + p[2] * center[2]);
    const radius = Math.min(...symbolLines('NAK_23', 1).flat().map(apart));
    for (const i of OTHER_STARS_OF.NAK_23) assert.ok(apart(skyPosition(OTHER_STARS[i], 1)) < radius);
});

test('every star has a readable name', () => {
    assert.equal(starName('alLeo'), 'Regulus (α Leonis)');
    assert.equal(starName('thHya'), 'θ Hydrae');
    assert.equal(starName('35Ari'), '35 Arietis');
    assert.equal(starName('ta-2Hya'), 'τ² Hydrae');
    for (const id of Object.keys(STARS)) assert.doesNotMatch(starName(id), /undefined|^[a-z]{2,3} /, id);
});

test('the serpent follows the stars of Hydra beyond the five of Āśleṣā', () => {
    assert.equal(starsOfTarget('NAK_8').length, 5);
    assert.ok(belongsToTarget('epHya') && !belongsToTarget('alHya'));
    const points = symbolLines('NAK_8', 1).flat();
    for (const id of bodyOfTarget('NAK_8')) {
        const star = starPosition(id, 1);
        // The body is up to 1.5° wide on each side of its middle.
        assert.ok(Math.min(...points.map((p) => Math.hypot(...p.map((v, i) => v - star[i])))) < 0.03, id);
    }
});
